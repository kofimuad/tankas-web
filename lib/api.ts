import axios from "axios";
import Cookies from "js-cookie";

const FALLBACK_API_URL = "https://tankas-server.onrender.com";

/**
 * Normalises whatever NEXT_PUBLIC_API_URL happens to contain.
 *
 * Two shapes break every request if passed through untouched:
 *  - no scheme ("api.example.com") — axios treats it as a relative path and
 *    resolves it against the frontend's own origin, giving a 404
 *  - a trailing slash — produces `host//api/...`, which FastAPI 404s rather
 *    than normalising
 */
function normalizeBaseUrl(raw: string | undefined): string {
  const trimmed = (raw ?? "").trim().replace(/\/+$/, "");
  if (!trimmed) return FALLBACK_API_URL;
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

const BASE_URL = normalizeBaseUrl(process.env.NEXT_PUBLIC_API_URL);

// ---------------------------------------------------------------------------
// Axios instance
// ---------------------------------------------------------------------------

export const apiClient = axios.create({
  baseURL: `${BASE_URL}/api`,
  headers: { "Content-Type": "application/json" },
});

// Attach token to every request
apiClient.interceptors.request.use((config) => {
  const token = Cookies.get("tankas_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auto-refresh on 401
apiClient.interceptors.response.use(
  (res) => res,
  async (error) => {
    if (error.response?.status === 401) {
      const refresh = Cookies.get("tankas_refresh");
      if (refresh) {
        try {
          const { data } = await axios.post(`${BASE_URL}/api/auth/refresh`, {
            refresh_token: refresh,
          });
          Cookies.set("tankas_token", data.access_token, { expires: 7 });
          Cookies.set("tankas_refresh", data.refresh_token, { expires: 30 });
          error.config.headers.Authorization = `Bearer ${data.access_token}`;
          return apiClient(error.config);
        } catch {
          Cookies.remove("tankas_token");
          Cookies.remove("tankas_refresh");
          window.location.href = "/login";
        }
      }
    }
    return Promise.reject(error);
  },
);

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface User {
  id: string;
  email: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
  total_points: number;
  badge_tier: "bronze" | "silver" | "gold";
  role: string;
  email_verified: boolean;
  created_at: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  refresh_token: string;
  token_type: string;
  email_verified: boolean;
  message?: string;
}

export interface Issue {
  id: string;
  title: string;
  description: string;
  picture_url: string;
  latitude: number;
  longitude: number;
  priority: "low" | "medium" | "high";
  difficulty: "easy" | "medium" | "hard";
  points_assigned: number;
  status: "open" | "resolved" | "pending_review" | "rejected";
  created_at: string;

  // Present on /issues/{id} and /issues/nearby, but not on the public /events
  // feed, which deliberately returns only non-sensitive columns.
  user_id?: string;
  ai_labels?: string[];
  ai_confidence_score?: number;
  location_source?: string;

  // Reporter details, returned by /events only.
  username?: string;
  display_name?: string;
  avatar_url?: string | null;
}

export interface Pledge {
  id: string;
  user_id: string;
  issue_id: string;
  pledge_type: "money" | "equipment" | "volunteer" | "other";
  description: string;
  quantity: number;
  amount: number | null;
  status: "pending" | "fulfilled" | "cancelled";
  pledger_name?: string;
  created_at: string;
}

// ---------------------------------------------------------------------------
// Auth API
// ---------------------------------------------------------------------------

export const authApi = {
  signup: async (data: {
    email: string;
    username: string;
    password: string;
    display_name?: string;
  }): Promise<AuthResponse> => {
    const res = await apiClient.post("/auth/signup", data);
    return res.data;
  },

  login: async (data: {
    username: string;
    password: string;
  }): Promise<AuthResponse> => {
    const res = await apiClient.post("/auth/login", data);
    return res.data;
  },

  verifyOTP: async (email: string, otp_code: string) => {
    const res = await apiClient.post("/auth/otp/verify", { email, otp_code });
    return res.data;
  },

  resendOTP: async (email: string) => {
    const res = await apiClient.post("/auth/otp/resend", { email });
    return res.data;
  },
};

// ---------------------------------------------------------------------------
// Profile API
// ---------------------------------------------------------------------------

export interface DashboardStats {
  total_points: number;
  issues_reported: number;
  tasks_completed: number;
  areas_cleaned: number;
  volunteer_hours: number;
  volunteer_streak: number;
  total_kg_collected: number;
  badges_earned: number;
}

export const profileApi = {
  // Activity counters live here, not on /auth/me, which returns only identity.
  getDashboard: async (): Promise<{ stats: DashboardStats }> => {
    const res = await apiClient.get("/users/me/dashboard");
    return res.data.data;
  },

  update: async (data: {
    display_name?: string;
    username?: string;
    phone?: string;
  }) => {
    const res = await apiClient.patch("/users/me", data);
    return res.data.data;
  },
};

// ---------------------------------------------------------------------------
// Issues API
// ---------------------------------------------------------------------------

/**
 * The API serializes NUMERIC columns as strings, so `latitude` and `longitude`
 * arrive as e.g. "5.7450404". Anything doing real maths on them — Leaflet
 * markers, `Number.isFinite` guards, distance sorting — silently fails on a
 * string, so coerce once here rather than at every call site.
 */
function normalizeIssue<T extends Record<string, unknown>>(raw: T): Issue {
  const num = (v: unknown) => (v === null || v === undefined ? v : Number(v));
  return {
    ...(raw as unknown as Issue),
    latitude: num(raw.latitude) as number,
    longitude: num(raw.longitude) as number,
    points_assigned: Number(raw.points_assigned ?? 0),
  };
}

export const issuesApi = {
  // The API has no "list all issues" route — /events is the public feed that
  // serves that purpose. It names the primary key `issue_id`, so map it back
  // to `id`, which is what IssueCard keys and links off.
  getAll: async (status?: string): Promise<Issue[]> => {
    const res = await apiClient.get("/events", { params: { status } });
    const events = res.data?.data?.events ?? [];
    return events.map(({ issue_id, ...rest }: { issue_id: string }): Issue =>
      normalizeIssue({ id: issue_id, ...rest }),
    );
  },

  getById: async (id: string): Promise<Issue> => {
    const res = await apiClient.get(`/issues/${id}`);
    return normalizeIssue(res.data);
  },

  getNearby: async (
    lat: number,
    lng: number,
    radius = 10,
  ): Promise<Issue[]> => {
    const res = await apiClient.get("/issues/nearby", {
      params: { latitude: lat, longitude: lng, radius_km: radius },
    });
    const list = res.data?.issues ?? res.data ?? [];
    return (Array.isArray(list) ? list : []).map(normalizeIssue);
  },

  create: async (formData: FormData): Promise<Issue> => {
    const res = await apiClient.post("/issues", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  },
};

// ---------------------------------------------------------------------------
// Pledges API
// ---------------------------------------------------------------------------

export const pledgesApi = {
  getByIssue: async (issueId: string) => {
    const res = await apiClient.get(`/issues/${issueId}/pledges`);
    return res.data.data;
  },

  create: async (
    issueId: string,
    data: {
      pledge_type: string;
      description: string;
      quantity?: number;
      amount?: number;
    },
  ) => {
    const res = await apiClient.post(`/issues/${issueId}/pledges`, data);
    return res.data.data;
  },

  cancel: async (pledgeId: string) => {
    const res = await apiClient.delete(`/pledges/${pledgeId}`);
    return res.data.data;
  },

  getMyPledges: async (status?: string) => {
    const res = await apiClient.get("/users/me/pledges", {
      params: { status },
    });
    return res.data.data;
  },

  fulfil: async (pledgeId: string) => {
    const res = await apiClient.post(`/pledges/${pledgeId}/fulfil`);
    return res.data?.data ?? res.data;
  },
};

// ---------------------------------------------------------------------------
// Public API (no auth required)
// ---------------------------------------------------------------------------

export interface PlatformStats {
  total_users: number;
  total_issues: number;
  resolved_issues: number;
  open_issues: number;
  total_kg_collected: number;
}

export interface Warrior {
  user_id: string;
  rank: number;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  total_points: number;
  badge_tier: "bronze" | "silver" | "gold";
  issues_reported: number;
  tasks_completed: number;
  total_kg_collected: number;
  joined_at: string;
}

export const publicApi = {
  getStats: async (): Promise<PlatformStats> => {
    const res = await apiClient.get("/stats");
    return res.data?.data ?? res.data;
  },

  getWarriors: async (limit = 50, offset = 0): Promise<Warrior[]> => {
    const res = await apiClient.get("/warriors", { params: { limit, offset } });
    const data = res.data?.data ?? res.data;
    return data?.warriors ?? [];
  },

  getWarrior: async (userId: string): Promise<Warrior> => {
    const res = await apiClient.get(`/warriors/${userId}`);
    return res.data?.data ?? res.data;
  },
};

// ---------------------------------------------------------------------------
// Comments API
// ---------------------------------------------------------------------------

export interface Comment {
  comment_id: string;
  content: string;
  created_at: string;
  author: {
    user_id: string;
    username: string;
    display_name: string | null;
    avatar_url: string | null;
  };
}

export const commentsApi = {
  // Public endpoint — readable without a token.
  getByIssue: async (
    issueId: string,
    limit = 50,
  ): Promise<{ comments: Comment[]; total: number }> => {
    const res = await apiClient.get(`/issues/${issueId}/comments`, {
      params: { limit },
    });
    return res.data.data;
  },

  create: async (issueId: string, content: string): Promise<Comment> => {
    const res = await apiClient.post(`/issues/${issueId}/comments`, { content });
    return res.data.data;
  },

  remove: async (commentId: string) => {
    const res = await apiClient.delete(`/comments/${commentId}`);
    return res.data.data;
  },
};

// ---------------------------------------------------------------------------
// Volunteers API
// ---------------------------------------------------------------------------

export const volunteersApi = {
  join: async (issueId: string) => {
    const res = await apiClient.post("/volunteers", { issue_id: issueId });
    return res.data;
  },

  getGroup: async (groupId: string) => {
    const res = await apiClient.get(`/volunteers/groups/${groupId}`);
    return res.data;
  },

  getProfile: async (userId: string) => {
    const res = await apiClient.get(`/volunteers/profile/${userId}`);
    return res.data;
  },

  transferLeadership: async (volunteerId: string, newLeaderUserId: string) => {
    const res = await apiClient.post(
      `/volunteers/${volunteerId}/transfer-leadership`,
      { new_leader_user_id: newLeaderUserId },
    );
    return res.data?.data ?? res.data;
  },
};

export interface GroupMember {
  volunteer_id: string;
  user_id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  is_leader: boolean;
  solo_work: boolean;
}

export interface Group {
  group_id: string;
  issue_id: string;
  leader_id: string;
  members: GroupMember[];
  member_count: number;
  created_at: string;
}

// ---------------------------------------------------------------------------
// Completion API
// ---------------------------------------------------------------------------

export const completionApi = {
  confirmParticipation: async (issueId: string, groupId: string) => {
    const res = await apiClient.post("/completion/confirm-participation", {
      issue_id: issueId,
      group_id: groupId,
    });
    return res.data?.data ?? res.data;
  },

  // Leader uploads the resolution photo; the API re-runs image analysis on it.
  completeIssue: async (issueId: string, groupId: string, file: File) => {
    const fd = new FormData();
    fd.append("issue_id", issueId);
    fd.append("group_id", groupId);
    fd.append("file", file);
    const res = await apiClient.post("/completion/complete-issue", fd, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data?.data ?? res.data;
  },

  // Points are split only across the volunteers named here.
  verifyVolunteers: async (
    issueId: string,
    groupId: string,
    verifiedVolunteerIds: string[],
  ) => {
    const res = await apiClient.post("/completion/verify-volunteers", {
      issue_id: issueId,
      group_id: groupId,
      verified_volunteer_ids: verifiedVolunteerIds,
    });
    return res.data?.data ?? res.data;
  },
};

// ---------------------------------------------------------------------------
// Leaderboard API
// ---------------------------------------------------------------------------

export const leaderboardApi = {
  get: async (type = "points", locationFilter = "global") => {
    const res = await apiClient.get(`/leaderboards/${type}`, {
      params: { location_type: locationFilter },
    });
    return res.data.data;
  },

  getUserRank: async (userId: string, type = "points") => {
    const res = await apiClient.get(`/users/${userId}/rank`, {
      params: { leaderboard_type: type },
    });
    return res.data.data;
  },
};

// ---------------------------------------------------------------------------
// Payments API
// ---------------------------------------------------------------------------

export const paymentsApi = {
  redeemPoints: async (data: {
    points: number;
    email: string;
    callback_url?: string;
  }) => {
    const res = await apiClient.post("/payments/redeem-points", data);
    return res.data.data;
  },

  verifyPayment: async (reference: string) => {
    const res = await apiClient.get(`/payments/verify/${reference}`);
    return res.data.data;
  },

  withdrawMomo: async (data: {
    points: number;
    momo_number: string;
    momo_provider: string;
  }) => {
    const res = await apiClient.post("/payments/withdraw-momo", data);
    return res.data.data;
  },

  getHistory: async (type?: string) => {
    const res = await apiClient.get("/payments/history", {
      params: { payment_type: type },
    });
    return res.data.data;
  },

  getRates: async () => {
    const res = await apiClient.get("/payments/rates");
    return res.data.data;
  },
};

// ---------------------------------------------------------------------------
// Collections API
// ---------------------------------------------------------------------------

export interface Destination {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  operating_hours: string | null;
  contact_phone: string | null;
  distance_km?: number;
}

export interface CollectorStats {
  total_collections: number;
  verified_collections: number;
  total_kg_collected: number;
  pending_collections?: number;
}

export const collectionsApi = {
  getNearbyDestinations: async (
    lat: number,
    lng: number,
    radiusKm = 10,
  ): Promise<Destination[]> => {
    const res = await apiClient.get("/destinations/nearby", {
      params: { latitude: lat, longitude: lng, radius_km: radiusKm },
    });
    const data = res.data?.data ?? res.data;
    return data?.destinations ?? data ?? [];
  },

  getCollectorStats: async (userId: string): Promise<CollectorStats> => {
    const res = await apiClient.get(`/collectors/${userId}/statistics`);
    return res.data?.data ?? res.data;
  },

  start: async (issueId: string) => {
    const res = await apiClient.post(`/start/${issueId}`);
    return res.data?.data ?? res.data;
  },

  // Multipart: proof photo, weight in kg and the GPS fix used for the
  // distance check against the destination.
  submit: async (issueId: string, formData: FormData) => {
    const res = await apiClient.post(`/submit/${issueId}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data?.data ?? res.data;
  },

  cancel: async (collectionId: string) => {
    const res = await apiClient.delete(`/collections/${collectionId}/cancel`);
    return res.data?.data ?? res.data;
  },

  getPendingVerifications: async (destinationId: string) => {
    const res = await apiClient.get(
      `/destinations/${destinationId}/pending-verifications`,
    );
    const data = res.data?.data ?? res.data;
    return data?.collections ?? data ?? [];
  },

  // Destination staff / admin confirm the drop-off actually arrived.
  verifyDelivery: async (collectionId: string, formData: FormData) => {
    const res = await apiClient.post(`/verify/${collectionId}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data?.data ?? res.data;
  },
};

// ---------------------------------------------------------------------------
// Rewards API
// ---------------------------------------------------------------------------

export interface Reward {
  id: string;
  name: string;
  description: string | null;
  cost_in_points: number;
  reward_type: string | null;
  is_available: boolean;
}

export const rewardsApi = {
  list: async (): Promise<Reward[]> => {
    const res = await apiClient.get("/rewards");
    const data = res.data?.data;
    return data?.rewards ?? data ?? [];
  },

  redeem: async (rewardId: string, quantity = 1) => {
    const res = await apiClient.post(`/rewards/${rewardId}/redeem`, {
      quantity,
    });
    return res.data.data;
  },

  myRedemptions: async () => {
    const res = await apiClient.get("/rewards/me/redemptions");
    const data = res.data?.data;
    return data?.redemptions ?? data ?? [];
  },
};

// ---------------------------------------------------------------------------
// Admin API
// ---------------------------------------------------------------------------

export const adminApi = {
  getOverview: async () => {
    const res = await apiClient.get("/admin/overview");
    return res.data.data;
  },

  getUsers: async (params?: {
    search?: string;
    limit?: number;
    offset?: number;
  }) => {
    const res = await apiClient.get("/admin/users", { params });
    return res.data.data;
  },

  banUser: async (userId: string, reason: string) => {
    const res = await apiClient.post(`/admin/users/${userId}/ban`, { reason });
    return res.data.data;
  },

  unbanUser: async (userId: string) => {
    const res = await apiClient.post(`/admin/users/${userId}/unban`);
    return res.data.data;
  },

  makeAdmin: async (userId: string) => {
    const res = await apiClient.post(`/admin/users/${userId}/make-admin`);
    return res.data.data;
  },

  verifyIssue: async (issueId: string, approved: boolean, notes?: string) => {
    const res = await apiClient.post(`/admin/issues/${issueId}/verify`, {
      approved,
      notes,
    });
    return res.data.data;
  },

  getPendingIssues: async () => {
    const res = await apiClient.get("/admin/issues/pending-review");
    return res.data.data;
  },

  classifyIssue: async (
    issueId: string,
    data: {
      difficulty: string;
      priority: string;
      approved: boolean;
      notes?: string;
    },
  ) => {
    const res = await apiClient.post(`/admin/issues/${issueId}/classify`, data);
    return res.data.data;
  },
};

// ---------------------------------------------------------------------------
// Token helpers
// ---------------------------------------------------------------------------

export const setTokens = (token: string, refreshToken: string) => {
  Cookies.set("tankas_token", token, { expires: 7 });
  Cookies.set("tankas_refresh", refreshToken, { expires: 30 });
};

export const clearTokens = () => {
  Cookies.remove("tankas_token");
  Cookies.remove("tankas_refresh");
};

export const getToken = () => Cookies.get("tankas_token");

// ---------------------------------------------------------------------------
// Server-side reads for link previews (generateMetadata, opengraph-image).
// Plain fetch with no cookies or redirects: these run on the server for
// crawlers like WhatsApp, so they must never throw. A failed read returns
// null and the preview falls back to the site-wide card.
// ---------------------------------------------------------------------------

async function publicGet<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${BASE_URL}/api${path}`, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return null;
    const body = await res.json();
    return (body?.data ?? body) as T;
  } catch {
    return null;
  }
}

export const previewApi = {
  getIssue: async (id: string): Promise<Issue | null> => {
    const raw = await publicGet<Record<string, unknown>>(`/issues/${encodeURIComponent(id)}`);
    return raw && raw.title ? normalizeIssue(raw) : null;
  },
  getWarrior: (userId: string) =>
    publicGet<Warrior>(`/warriors/${encodeURIComponent(userId)}`),
};

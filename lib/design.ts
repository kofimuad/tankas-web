/**
 * Design-system lookups shared by every screen.
 *
 * The tier thresholds and points formula mirror the backend
 * (`app/utils/points_calculator.py`) — keep them in sync if that file changes.
 */

export type Tier = "bronze" | "silver" | "gold";
export type Priority = "low" | "medium" | "high";
export type Difficulty = "easy" | "medium" | "hard";
export type IssueStatus = "open" | "pending_review" | "resolved" | "rejected";

type Swatch = { text: string; dot: string; soft: string; label: string };

export const STATUS: Record<IssueStatus, Swatch> = {
  open: {
    text: "text-status-open",
    dot: "bg-status-open",
    soft: "bg-leaf-soft",
    label: "Open",
  },
  pending_review: {
    text: "text-status-review",
    dot: "bg-status-review",
    soft: "bg-gold-soft",
    label: "In review",
  },
  resolved: {
    text: "text-status-resolved",
    dot: "bg-status-resolved",
    soft: "bg-lagoon-soft",
    label: "Resolved",
  },
  rejected: {
    text: "text-status-rejected",
    dot: "bg-status-rejected",
    soft: "bg-danger-soft",
    label: "Rejected",
  },
};

export const PRIORITY: Record<Priority, Swatch> = {
  low: { text: "text-prio-low", dot: "bg-prio-low", soft: "bg-surface-2", label: "Low" },
  medium: { text: "text-prio-med", dot: "bg-prio-med", soft: "bg-ember-soft", label: "Medium" },
  high: { text: "text-prio-high", dot: "bg-prio-high", soft: "bg-danger-soft", label: "High" },
};

export const DIFFICULTY: Record<Difficulty, Swatch> = {
  easy: { text: "text-diff-easy", dot: "bg-diff-easy", soft: "bg-leaf-soft", label: "Easy" },
  medium: { text: "text-diff-med", dot: "bg-diff-med", soft: "bg-gold-soft", label: "Medium" },
  hard: { text: "text-diff-hard", dot: "bg-diff-hard", soft: "bg-grape-soft", label: "Hard" },
};

/** `fill` paints medals and avatars; `text` is the contrast-safe ink for words and icons. */
export const TIER: Record<Tier, { label: string; ring: string; text: string; fill: string; onFill: string }> = {
  bronze: { label: "Bronze", ring: "ring-tier-bronze", text: "text-tier-bronze-ink", fill: "bg-tier-bronze", onFill: "text-white" },
  silver: { label: "Silver", ring: "ring-tier-silver", text: "text-tier-silver-ink", fill: "bg-tier-silver", onFill: "text-on-leaf" },
  gold: { label: "Gold", ring: "ring-tier-gold", text: "text-tier-gold-ink", fill: "bg-tier-gold", onFill: "text-on-gold" },
};

const TIER_FLOOR: Record<Tier, number> = { bronze: 0, silver: 101, gold: 501 };
const TIER_CEIL: Record<Tier, number | null> = { bronze: 101, silver: 501, gold: null };

export function tierForPoints(points: number): Tier {
  if (points >= 501) return "gold";
  if (points >= 101) return "silver";
  return "bronze";
}

/** Points still needed for the next tier, or null at gold. */
export function pointsToNextTier(points: number): number | null {
  const ceil = TIER_CEIL[tierForPoints(points)];
  return ceil === null ? null : Math.max(ceil - points, 0);
}

/** 0–100 progress through the current tier band. */
export function tierProgress(points: number): number {
  const tier = tierForPoints(points);
  const ceil = TIER_CEIL[tier];
  if (ceil === null) return 100;
  const floor = TIER_FLOOR[tier];
  return Math.min(Math.max(((points - floor) / (ceil - floor)) * 100, 0), 100);
}

export function nextTierLabel(points: number): string | null {
  const tier = tierForPoints(points);
  if (tier === "bronze") return "Silver";
  if (tier === "silver") return "Gold";
  return null;
}

export const formatPoints = (n: number) => n.toLocaleString();

export const formatKg = (n: number) =>
  n >= 100
    ? Math.round(n).toLocaleString()
    : n.toFixed(n % 1 === 0 ? 0 : 1);

/** Tone families for icon tiles, quest cards and badges. */
export type Tone = "leaf" | "gold" | "ember" | "lagoon" | "grape";
export const TONE: Record<Tone, { soft: string; ink: string; solid: string; on: string }> = {
  leaf: { soft: "bg-leaf-soft", ink: "text-leaf-ink", solid: "bg-leaf", on: "text-on-leaf" },
  gold: { soft: "bg-gold-soft", ink: "text-gold-ink", solid: "bg-gold", on: "text-on-gold" },
  ember: { soft: "bg-ember-soft", ink: "text-ember-ink", solid: "bg-ember", on: "text-on-ember" },
  lagoon: { soft: "bg-lagoon-soft", ink: "text-lagoon-ink", solid: "bg-lagoon", on: "text-on-lagoon" },
  grape: { soft: "bg-grape-soft", ink: "text-grape-ink", solid: "bg-grape", on: "text-on-grape" },
};

export function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

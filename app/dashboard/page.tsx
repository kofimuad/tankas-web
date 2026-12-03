"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { AuthGuard } from "@/components/auth-guard";
import { AppShell } from "@/components/app-shell";
import { TierHero } from "@/components/tier-hero";
import { IssueCard } from "@/components/issue-card";
import { StatTile } from "@/components/ui/stat-tile";
import { Icon, type IconName } from "@/components/ui/icon";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  TIER,
  TONE,
  formatKg,
  formatPoints,
  greeting,
  initials,
  tierForPoints,
  type Tone,
} from "@/lib/design";
import {
  issuesApi,
  leaderboardApi,
  profileApi,
  type DashboardStats,
  type Issue,
} from "@/lib/api";
import { cn } from "@/lib/utils";

// Accra city centre — used when the browser denies or lacks geolocation.
const FALLBACK_COORDS = { lat: 5.6037, lng: -0.187 };

type RankRow = {
  rank: number;
  username: string;
  display_name?: string | null;
  metric_value: number;
};

function DashboardContent() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [nearby, setNearby] = useState<Issue[]>([]);
  const [rankings, setRankings] = useState<RankRow[]>([]);
  const [rank, setRank] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    // Counters load independently of the map data: a failure in one should not
    // blank the other.
    profileApi
      .getDashboard()
      .then((d) => setStats(d?.stats ?? null))
      .catch(() => setStats(null));

    leaderboardApi
      .get("points", "global")
      .then((d) => setRankings((d?.rankings ?? []).slice(0, 4)))
      .catch(() => setRankings([]));

    const load = async (lat: number, lng: number) => {
      try {
        const [issues, rankData] = await Promise.all([
          issuesApi.getNearby(lat, lng, 20),
          leaderboardApi.getUserRank(user.id, "points"),
        ]);
        setNearby(issues.slice(0, 4));
        setRank(rankData?.rank ?? null);
      } catch {
        // Leave the empty state in place.
      } finally {
        setLoading(false);
      }
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => load(pos.coords.latitude, pos.coords.longitude),
        () => load(FALLBACK_COORDS.lat, FALLBACK_COORDS.lng),
      );
    } else {
      load(FALLBACK_COORDS.lat, FALLBACK_COORDS.lng);
    }
  }, [user]);

  if (!user) return null;

  const name = user.display_name || user.username;
  const tier = tierForPoints(user.total_points);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5 px-4 py-4 lg:px-8 lg:py-7">
      {/* Mobile identity header. On desktop the topbar carries these actions. */}
      <header className="flex items-center gap-2.5 lg:hidden">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-ink-muted">{greeting()}</p>
          <p className="truncate font-display text-[26px] font-semibold leading-[30px] text-ink">
            {name.split(" ")[0]}
          </p>
        </div>
        <ThemeToggle />
        <Link
          href="/profile"
          aria-label="Your profile"
          className={cn(
            "grid size-11 shrink-0 place-items-center rounded-full bg-leaf font-display text-[15px] font-semibold text-on-leaf ring-[3px] ring-offset-2 ring-offset-canvas",
            TIER[tier].ring,
          )}
        >
          {initials(name)}
        </Link>
      </header>

      <header className="hidden items-center justify-between lg:flex">
        <div>
          <h1 className="font-display text-[34px] font-bold leading-[38px] text-ink">
            {greeting()}, {name.split(" ")[0]}
          </h1>
          <p className="text-base font-semibold text-ink-muted">
            {nearby.length} open quests near you
          </p>
        </div>
        {rank && (
          <Link
            href="/leaderboard"
            className="tk-card flex items-center gap-2 px-4 py-2.5 text-sm font-extrabold"
          >
            <Icon name="trophy" size={18} className={TIER[tier].text} />
            <span className="text-ink">Rank #{rank}</span>
          </Link>
        )}
      </header>

      <div className="flex flex-wrap gap-2">
        <Chip icon="flame" coin="bg-ember text-on-ember" label={`${stats?.volunteer_streak ?? 0}`} title="Day streak" />
        <Chip icon="zap" coin="bg-leaf text-on-leaf" label={formatPoints(user.total_points)} title="Points" />
        <Chip icon="medal" coin={cn(TIER[tier].fill, TIER[tier].onFill)} label={TIER[tier].label} title="Tier" />
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <StreakCard days={stats?.volunteer_streak ?? 0} />

          <section className="space-y-2.5">
            <h2 className="font-display text-[21px] font-semibold text-ink">
              Ways to earn today
            </h2>
            <QuestLink href="/report" icon="camera" tone="leaf" title="Report a new spot" meta="Snap a photo of rubbish near you" reward="+15" />
            <QuestLink href="/map" icon="users" tone="lagoon" title="Join a cleanup crew" meta="Clear a spot with neighbours" reward="+10–60" />
            <QuestLink href="/collections" icon="recycle" tone="gold" title="Deliver to a depot" meta="Plastic and metal, weighed and paid" reward="GHS 2/kg" />
          </section>

          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-[21px] font-semibold text-ink">
                Near you
              </h2>
              <Link
                href="/map"
                className="flex items-center gap-1 text-sm font-extrabold text-leaf-ink"
              >
                See map
                <Icon name="forward" size={16} />
              </Link>
            </div>

            {loading ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {[0, 1].map((i) => (
                  <div key={i} className="skeleton h-64" />
                ))}
              </div>
            ) : nearby.length ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {nearby.map((issue) => (
                  <IssueCard key={issue.id} issue={issue} />
                ))}
              </div>
            ) : (
              <EmptyState />
            )}
          </section>
        </div>

        <aside className="space-y-5">
          <TierHero points={user.total_points} />

          <div className="grid grid-cols-2 gap-3">
            <StatTile icon="flag" value={stats?.issues_reported ?? 0} label="Reports" />
            <StatTile icon="broom" tone="lagoon" value={stats?.tasks_completed ?? 0} label="Cleanups" />
            <StatTile icon="recycle" tone="gold" value={`${formatKg(stats?.total_kg_collected ?? 0)} kg`} label="Collected" />
            <StatTile icon="clock" tone="grape" value={stats?.volunteer_hours ?? 0} label="Volunteer hours" />
          </div>

          {rankings.length > 0 && (
            <section className="tk-card overflow-hidden p-1.5">
              <div className="flex items-center justify-between px-3 pb-1 pt-2.5">
                <h2 className="font-display text-[17px] font-semibold text-ink">
                  Top Warriors
                </h2>
                <Link href="/leaderboard" className="text-sm font-extrabold text-leaf-ink">
                  Ranks
                </Link>
              </div>
              {rankings.map((row) => (
                <div
                  key={row.rank}
                  className="flex items-center gap-3 rounded-md px-3 py-2.5"
                >
                  <span className="numeric w-5 text-center text-[17px] font-semibold text-ink-muted">
                    {row.rank}
                  </span>
                  <span className="grid size-9 place-items-center rounded-full bg-leaf-soft text-xs font-extrabold text-leaf-ink">
                    {initials(row.display_name || row.username)}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-base font-extrabold text-ink">
                    {row.display_name || row.username}
                  </span>
                  <span className="numeric text-[17px] font-semibold text-ink">
                    {Math.round(row.metric_value).toLocaleString()}
                  </span>
                </div>
              ))}
            </section>
          )}

          {!user.email_verified && (
            <Link
              href={`/verify-email?email=${encodeURIComponent(user.email)}`}
              className="flex items-center gap-3 rounded-lg bg-gold-soft p-4"
            >
              <Icon name="info" size={20} className="shrink-0 text-gold-ink" />
              <span className="flex-1 text-sm font-bold text-gold-ink">
                Verify your email to unlock redemptions.
              </span>
              <Icon name="forward" size={16} className="text-gold-ink" />
            </Link>
          )}
        </aside>
      </div>
    </div>
  );
}

function Chip({ icon, coin, label, title }: { icon: IconName; coin: string; label: string; title: string }) {
  return (
    <span
      title={title}
      className="inline-flex h-[38px] items-center gap-1.5 rounded-full border-2 border-border bg-surface pl-1.5 pr-3"
    >
      <span className={cn("grid size-[26px] place-items-center rounded-full", coin)}>
        <Icon name={icon} size={16} />
      </span>
      <span className="numeric text-[17px] font-semibold text-ink">{label}</span>
      <span className="sr-only">{title}</span>
    </span>
  );
}

/** Seven flames; the streak lights them from the left. The API gives a count, not dates. */
function StreakCard({ days }: { days: number }) {
  const lit = Math.min(days, 7);
  return (
    <section className="tk-card flex flex-col gap-3.5 p-4">
      <div>
        <h2 className="font-display text-[21px] font-semibold text-ink">
          {days > 0 ? `${days}-day streak` : "Start a streak"}
        </h2>
        <p className="text-sm font-semibold text-ink-muted">
          {days > 0
            ? "Do one cleanup today to keep it alive"
            : "Volunteer on a cleanup today to light the first flame"}
        </p>
      </div>
      <div className="flex justify-between" aria-hidden>
        {Array.from({ length: 7 }, (_, i) => (
          <span
            key={i}
            className={cn(
              "grid size-9 place-items-center rounded-full",
              i < lit
                ? "bg-ember text-on-ember"
                : i === lit
                  ? "border-2 border-ember text-ink-muted"
                  : "bg-surface-2 text-ink-muted",
            )}
          >
            <Icon name="flame" size={18} />
          </span>
        ))}
      </div>
    </section>
  );
}

function QuestLink({
  href,
  icon,
  tone,
  title,
  meta,
  reward,
}: {
  href: string;
  icon: IconName;
  tone: Tone;
  title: string;
  meta: string;
  reward: string;
}) {
  return (
    <Link
      href={href}
      className="tk-card flex items-center gap-3 p-3.5 transition-colors hover:border-leaf-edge"
    >
      <span className={cn("grid size-12 shrink-0 place-items-center rounded-md", TONE[tone].soft)}>
        <Icon name={icon} size={24} className={TONE[tone].ink} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-display text-[17px] font-semibold text-ink">{title}</span>
        <span className="block text-sm font-semibold text-ink-muted">{meta}</span>
      </span>
      <span
        className={cn(
          "shrink-0 rounded-full px-2.5 py-1.5 text-[15px] font-extrabold",
          tone === "gold" ? "bg-gold-soft text-gold-ink" : "bg-leaf-soft text-leaf-ink",
        )}
      >
        {reward}
      </span>
    </Link>
  );
}

function EmptyState() {
  return (
    <div className="tk-card flex flex-col items-center gap-2 px-6 py-12 text-center">
      <Icon name="leaf" size={32} className="text-leaf-ink" />
      <p className="text-base font-semibold text-ink-muted">
        No open issues nearby — your area is clean.
      </p>
      <Link href="/issues" className="text-sm font-extrabold text-leaf-ink">
        Browse all issues
      </Link>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <AuthGuard>
      <AppShell>
        <DashboardContent />
      </AppShell>
    </AuthGuard>
  );
}

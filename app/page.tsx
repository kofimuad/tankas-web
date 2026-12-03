"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { IssueCard } from "@/components/issue-card";
import { Icon, type IconName } from "@/components/ui/icon";
import { Logo, LogoMark } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { TONE, formatKg, type Tone } from "@/lib/design";
import {
  issuesApi,
  publicApi,
  type Issue,
  type PlatformStats,
} from "@/lib/api";
import { cn } from "@/lib/utils";

// Rewards mirror the backend: 15 pts per report, 10–60 per cleanup, GHS 2/kg.
const STEPS: { icon: IconName; title: string; body: string; reward: string; tone: Tone }[] = [
  {
    icon: "camera",
    title: "Report it",
    body: "Snap a photo. AI spots the waste, estimates the weight and pins it on the map.",
    reward: "+15 pts per report",
    tone: "leaf",
  },
  {
    icon: "users",
    title: "Clean it up",
    body: "Join or lead a crew. Crew members verify the after photo, then points go out.",
    reward: "10–60 pts per cleanup",
    tone: "lagoon",
  },
  {
    icon: "recycle",
    title: "Collect it",
    body: "Bring plastic and metal to a depot. It is weighed and paid to your MoMo.",
    reward: "GHS 2 per kg",
    tone: "gold",
  },
];

export default function LandingPage() {
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [issues, setIssues] = useState<Issue[]>([]);

  useEffect(() => {
    publicApi
      .getStats()
      .then(setStats)
      .catch(() => setStats(null));

    issuesApi
      .getAll()
      .then((data) => setIssues(data.slice(0, 3)))
      .catch(() => setIssues([]));
  }, []);

  return (
    <div className="min-h-screen bg-canvas">
      <div className="bg-forest text-on-forest">
        <header className="mx-auto flex h-18 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link href="/" aria-label="Tankas home" className="shrink-0">
            <Logo size={34} />
          </Link>
          <nav className="flex shrink-0 items-center gap-2">
            <ThemeToggle className="hidden border-white/15 bg-white/10 text-on-forest hover:bg-white/15 sm:grid" />
            <Link
              href="/login"
              className="tk-btn tk-btn-sm tk-btn-on-dark hidden min-[380px]:inline-flex"
            >
              Log in
            </Link>
            <Link href="/signup" className="tk-btn tk-btn-sm tk-btn-leaf">
              Get started
            </Link>
          </nav>
        </header>

        <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-16 pt-8 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:pb-24 lg:pt-14">
          <div className="flex flex-col gap-5">
            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-sm font-extrabold">
              <Icon name="pin" size={15} className="text-leaf" />
              Built for Ghana
            </span>
            <h1 className="font-display text-[clamp(2.4rem,7vw,4.25rem)] font-bold leading-[1.04]">
              Clean your street.
              <br />
              <span className="text-gold">Get paid for it.</span>
            </h1>
            <p className="max-w-xl text-lg font-semibold leading-relaxed text-on-forest-muted">
              Spot rubbish, rally your neighbours and clear it. Every cleanup
              earns points, and every kilo you deliver pays cedis to your MoMo.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href="/signup" className="tk-btn tk-btn-leaf">
                Start your first quest
                <Icon name="forward" size={20} />
              </Link>
              <Link href="/map" className="tk-btn tk-btn-on-dark">
                <Icon name="map" size={20} />
                See it on the map
              </Link>
            </div>
          </div>

          <ul className="flex flex-col gap-3">
            {STEPS.map((step) => (
              <li
                key={step.title}
                className="flex items-center gap-3.5 rounded-lg bg-white/8 p-4"
              >
                <span
                  className={cn(
                    "grid size-12 shrink-0 place-items-center rounded-md",
                    TONE[step.tone].solid,
                    TONE[step.tone].on,
                  )}
                >
                  <Icon name={step.icon} size={24} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-lg font-semibold">
                    {step.title}
                  </span>
                  <span className="block text-sm font-semibold text-on-forest-muted">
                    {step.body}
                  </span>
                </span>
                <span
                  className={cn(
                    "hidden shrink-0 text-right font-display text-base font-semibold sm:block",
                    step.tone === "gold" ? "text-gold" : "text-leaf",
                  )}
                >
                  {step.reward}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <main>
        {stats && (
          <section className="mx-auto -mt-8 max-w-5xl px-5">
            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { value: stats.total_users.toLocaleString(), label: "Warriors", icon: "users" as const, tone: "leaf" as const },
                { value: stats.resolved_issues.toLocaleString(), label: "Areas cleaned", icon: "check" as const, tone: "lagoon" as const },
                { value: stats.open_issues.toLocaleString(), label: "Open quests", icon: "quest" as const, tone: "ember" as const },
                { value: `${formatKg(stats.total_kg_collected)} kg`, label: "Waste collected", icon: "recycle" as const, tone: "gold" as const },
              ].map((s) => (
                <div key={s.label} className="tk-card flex flex-col gap-1.5 p-4">
                  <span className={cn("grid size-9 place-items-center rounded-sm", TONE[s.tone].soft)}>
                    <Icon name={s.icon} size={18} className={TONE[s.tone].ink} />
                  </span>
                  <dt className="order-last text-xs font-extrabold text-ink-muted">
                    {s.label}
                  </dt>
                  <dd className="numeric text-2xl font-semibold text-ink sm:text-3xl">
                    {s.value}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        <section className="mx-auto max-w-6xl px-5 py-16">
          <h2 className="font-display text-3xl font-semibold text-ink sm:text-4xl">
            Three ways to earn
          </h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {STEPS.map((step) => (
              <div key={step.title} className="tk-card flex flex-col gap-3 p-6">
                <span className={cn("grid size-14 place-items-center rounded-md", TONE[step.tone].soft)}>
                  <Icon name={step.icon} size={28} className={TONE[step.tone].ink} />
                </span>
                <h3 className="font-display text-2xl font-semibold text-ink">
                  {step.title}
                </h3>
                <p className="text-base font-semibold leading-relaxed text-ink-muted">
                  {step.body}
                </p>
                <p className={cn("font-display text-lg font-semibold", TONE[step.tone].ink)}>
                  {step.reward}
                </p>
              </div>
            ))}
          </div>
        </section>

        {issues.length > 0 && (
          <section className="mx-auto max-w-6xl px-5 pb-16">
            <div className="mb-6 flex items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-3xl font-semibold text-ink">
                  Quests open now
                </h2>
                <p className="mt-1 text-base font-semibold text-ink-muted">
                  Live reports from the community.
                </p>
              </div>
              <Link
                href="/issues"
                className="flex shrink-0 items-center gap-1 whitespace-nowrap text-sm font-extrabold text-leaf-ink"
              >
                See all
                <Icon name="forward" size={16} />
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {issues.map((issue) => (
                <IssueCard key={issue.id} issue={issue} />
              ))}
            </div>
          </section>
        )}

        <section className="mx-auto max-w-6xl px-5 pb-20">
          <div className="flex flex-col items-center gap-5 rounded-xl bg-forest px-6 py-14 text-center text-on-forest">
            <LogoMark size={72} className="tk-pop" />
            <h2 className="max-w-lg font-display text-3xl font-bold leading-tight sm:text-4xl">
              Your street gets cleaner.{" "}
              <span className="text-gold">You get paid.</span>
            </h2>
            <p className="max-w-md text-base font-semibold text-on-forest-muted">
              It takes one photo to start your first quest.
            </p>
            <Link href="/signup" className="tk-btn tk-btn-gold">
              Create your account
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t-2 border-border py-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 text-sm font-bold text-ink-muted">
          <span className="flex items-center gap-3">
            <LogoMark size={24} />© {new Date().getFullYear()} Tankas
          </span>
          <nav className="flex gap-5">
            <Link href="/issues" className="hover:text-ink">
              Quests
            </Link>
            <Link href="/leaderboard" className="hover:text-ink">
              Leaderboard
            </Link>
            <Link href="/signup" className="hover:text-ink">
              Sign up
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}

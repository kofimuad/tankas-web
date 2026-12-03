"use client";

import Image from "next/image";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { BeforeAfter } from "@/components/landing/before-after";
import { HeroPhone } from "@/components/landing/hero-phone";
import { IssueMap } from "@/components/landing/issue-map";
import { RewardsCalculator } from "@/components/landing/rewards-calculator";
import { Logo, LogoMark } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Icon } from "@/components/ui/icon";
import { issuesApi, publicApi, type Issue, type Warrior } from "@/lib/api";
import { STATUS, TIER, formatKg, initials } from "@/lib/design";
import { CLEANUP_SHOWCASE, TESTIMONIALS } from "@/lib/landing-content";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "#how", label: "How it works" },
  { href: "#rewards", label: "Rewards" },
  { href: "#map", label: "Map" },
  { href: "#faq", label: "FAQ" },
];

const FAQ = [
  {
    q: "Is Tankas free?",
    a: "Yes. You never pay to report, join a cleanup or cash out your points.",
  },
  {
    q: "How do I get paid?",
    a: "Points turn into cedis at 100 pts = GHS 1, and depot deliveries pay GHS 2 per kg. Both go to your Mobile Money number.",
  },
  {
    q: "How do you know a cleanup really happened?",
    a: "The Group Leader uploads an after photo and ticks off who took part. Points go out only after that check.",
  },
  {
    q: "Do I need to sign up to look around?",
    a: "No. The quests open right now are on this page. You need a free account to open the full map, report a spot or join a cleanup.",
  },
];

function Eyebrow({ children, money }: { children: React.ReactNode; money?: boolean }) {
  return (
    <p className={cn("text-[15px] font-extrabold", money ? "text-gold-ink" : "text-leaf-ink")}>
      {children}
    </p>
  );
}

function SectionTitle({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <h2 className={cn("mt-1.5 font-display text-[clamp(1.9rem,4vw,2.75rem)] font-semibold leading-[1.1] text-ink", className)}>
      {children}
    </h2>
  );
}

export default function LandingPage() {
  const { data: stats } = useQuery({
    queryKey: ["public-stats"],
    queryFn: publicApi.getStats,
  });
  const { data: issues = [], isPending: issuesLoading } = useQuery({
    queryKey: ["public-events"],
    queryFn: () => issuesApi.getAll(),
  });
  const { data: warriors = [] } = useQuery({
    queryKey: ["public-warriors", 3],
    queryFn: () => publicApi.getWarriors(3),
  });

  const openIssues = issues.filter((i) => i.status === "open");
  const podium = warriors.slice(0, 3);

  return (
    <div className="min-h-screen bg-canvas">
      {/* 1. Hero */}
      <div className="overflow-hidden bg-forest text-on-forest">
        <header className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <Link href="/" aria-label="Tankas home" className="shrink-0">
            <Logo size={34} />
          </Link>
          <nav aria-label="Sections" className="hidden items-center gap-6 text-[15px] font-extrabold md:flex">
            {NAV.map((n) => (
              <a key={n.href} href={n.href} className="text-on-forest-muted transition-colors hover:text-on-forest">
                {n.label}
              </a>
            ))}
          </nav>
          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle className="hidden border-white/15 bg-white/10 text-on-forest hover:bg-white/15 sm:grid" />
            <Link href="/login" className="tk-btn tk-btn-sm tk-btn-on-dark hidden min-[380px]:inline-flex">
              Log in
            </Link>
            <Link href="/signup" className="tk-btn tk-btn-sm tk-btn-leaf">
              Get started
            </Link>
          </div>
        </header>

        <section className="mx-auto flex max-w-6xl flex-wrap items-end gap-12 px-5 pt-8 sm:px-6 lg:pt-12">
          <div className="flex min-w-0 flex-[1_1_440px] flex-col gap-5 pb-4 lg:pb-20">
            <h1 className="font-display text-[clamp(2.6rem,6vw,4.5rem)] font-bold leading-[1.02] tracking-[-0.02em]">
              Clean your street.
              <br />
              <span className="text-gold">Get paid for it.</span>
            </h1>
            <p className="max-w-[520px] text-lg font-semibold leading-relaxed text-on-forest-muted">
              Spot rubbish, rally your neighbours and clear it. Every cleanup
              earns points, and every kilo you bring to a depot pays cedis to
              your MoMo.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href="/signup" className="tk-btn tk-btn-leaf">
                Start your first quest
                <Icon name="forward" size={20} />
              </Link>
              <a href="#map" className="tk-btn tk-btn-on-dark">
                <Icon name="map" size={20} />
                See the map
              </a>
            </div>
            {stats && stats.total_users > 0 && (
              <p className="text-[15px] font-bold text-on-forest-muted">
                <span className="text-on-forest">{stats.total_users.toLocaleString()} Warriors</span>{" "}
                have collected{" "}
                <span className="text-on-forest">{formatKg(stats.total_kg_collected)} kg</span> so far
              </p>
            )}
          </div>
          <div className="flex min-w-0 flex-[1_1_340px] justify-center">
            <HeroPhone />
          </div>
        </section>
      </div>

      <main>
        {/* 2. Live numbers */}
        {stats && (
          <section aria-label="Tankas in numbers" className="mx-auto max-w-5xl px-5 pt-7">
            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { value: stats.total_users.toLocaleString(), label: "Warriors" },
                { value: stats.resolved_issues.toLocaleString(), label: "Areas cleaned" },
                { value: stats.open_issues.toLocaleString(), label: "Open quests" },
                { value: `${formatKg(stats.total_kg_collected)} kg`, label: "Waste collected" },
              ].map((s) => (
                <div key={s.label} className="tk-card flex flex-col-reverse gap-0.5 p-4">
                  <dt className="text-sm font-extrabold text-ink-muted">{s.label}</dt>
                  <dd className="numeric font-display text-[28px] font-semibold text-ink sm:text-[34px]">{s.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        {/* 3. How it works */}
        <section id="how" className="mx-auto max-w-6xl scroll-mt-6 px-5 pt-20 sm:px-6 lg:pt-24">
          <Eyebrow>How it works</Eyebrow>
          <SectionTitle className="mb-8">Three steps. Points at every one.</SectionTitle>
          <ol className="grid gap-4 md:grid-cols-3">
            <Step n={1} title="Report it" reward="+15 pts" tone="leaf" body="Snap a photo. AI spots the waste, estimates the weight and pins it on the map.">
              <div className="grid h-[92px] place-items-center rounded-sm border-2 border-dashed border-leaf-edge bg-leaf-soft text-leaf-ink">
                <Icon name="camera" size={28} />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {["Plastic bottles", "Sachets", "~40 kg"].map((l) => (
                  <span key={l} className="rounded-full bg-grape-soft px-2.5 py-1 text-xs font-extrabold text-grape-ink">{l}</span>
                ))}
              </div>
            </Step>
            <Step n={2} title="Clean it up" reward="10–60 pts" tone="lagoon" body="Join or lead a Cleanup Group. The leader checks who turned up, then points go out.">
              {[
                { who: "Abena · Leader", ini: "AB", done: true, tile: "bg-gold text-on-gold" },
                { who: "Kwame", ini: "KO", done: true, tile: "bg-lagoon text-on-lagoon" },
                { who: "Esi", ini: "EM", done: false, tile: "bg-ember text-on-ember" },
              ].map((m) => (
                <div key={m.who} className="flex items-center gap-2 rounded-sm bg-surface p-2">
                  <span className={cn("grid size-7 place-items-center rounded-full text-[11px] font-extrabold", m.tile)}>{m.ini}</span>
                  <span className="flex-1 text-sm font-extrabold text-ink">{m.who}</span>
                  <span className={cn("grid size-[22px] place-items-center rounded-[7px]", m.done ? "bg-leaf text-on-leaf" : "border-2 border-border-strong")}>
                    {m.done && <Icon name="check-plain" size={13} strokeWidth={3} />}
                  </span>
                </div>
              ))}
            </Step>
            <Step n={3} title="Collect it" reward="GHS 2 per kg" tone="gold" body="Bring plastic and metal to a depot. It is weighed and paid straight to your MoMo.">
              <div className="flex items-baseline justify-between rounded-sm bg-surface px-3 py-2.5">
                <span className="text-sm font-extrabold text-ink-muted">Weighed at the depot</span>
                <span className="numeric font-display text-xl font-semibold text-ink">8.4 kg</span>
              </div>
              <div className="flex items-baseline justify-between rounded-sm bg-gold px-3 py-2.5 text-on-gold">
                <span className="text-sm font-extrabold">Paid to MoMo</span>
                <span className="numeric font-display text-xl font-semibold">GHS 16.80</span>
              </div>
            </Step>
          </ol>
        </section>

        {/* 4. Before / after — shown once a real verified cleanup is added in lib/landing-content.ts */}
        {CLEANUP_SHOWCASE && (
          <section className="mx-auto flex max-w-6xl flex-wrap items-center gap-10 px-5 pt-20 sm:px-6 lg:pt-24">
            <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-3.5">
              <Eyebrow>Real cleanups</Eyebrow>
              <SectionTitle>One afternoon. One clear street.</SectionTitle>
              <p className="text-[17px] font-semibold leading-relaxed text-ink-muted">
                Every cleanup ends with an after photo that the group checks
                before anyone is paid. Here is what that looks like.
              </p>
              <div className="flex flex-wrap gap-2 text-sm font-extrabold">
                <span className="rounded-full bg-lagoon-soft px-3 py-2 text-lagoon-ink">{CLEANUP_SHOWCASE.warriors} Warriors</span>
                <span className="rounded-full bg-leaf-soft px-3 py-2 text-leaf-ink">{formatKg(CLEANUP_SHOWCASE.kg)} kg removed</span>
                <span className="rounded-full bg-gold-soft px-3 py-2 text-gold-ink">+{CLEANUP_SHOWCASE.points} pts each</span>
              </div>
              <p className="text-sm font-bold text-ink-muted">{CLEANUP_SHOWCASE.place}</p>
            </div>
            <div className="min-w-0 flex-[1.4_1_420px]">
              <BeforeAfter {...CLEANUP_SHOWCASE} />
            </div>
          </section>
        )}

        {/* 5. Live map */}
        {/* Always rendered, so the "See the map" and nav links always land here. */}
        {(
          <section id="map" className="mx-auto max-w-6xl scroll-mt-6 px-5 pt-20 sm:px-6 lg:pt-24">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <Eyebrow>Live on the map</Eyebrow>
                <SectionTitle>
                  {stats?.open_issues
                    ? `${stats.open_issues.toLocaleString()} quests waiting`
                    : "Quests waiting near you"}
                </SectionTitle>
              </div>
              <Link href="/map" className="flex items-center gap-1 text-base font-extrabold text-leaf-ink">
                Open the full map
                <Icon name="forward" size={18} />
              </Link>
            </div>
            <div className="flex flex-wrap gap-4">
              <div className="min-w-0 flex-[1.6_1_420px]">
                {issuesLoading ? (
                  <div className="skeleton h-[300px] rounded-xl sm:h-[420px]" />
                ) : (
                  <IssueMap issues={issues} />
                )}
              </div>
              <div className="flex min-w-0 flex-[1_1_300px] flex-col gap-2.5">
                {issuesLoading
                  ? [0, 1, 2].map((i) => <div key={i} className="skeleton h-[92px] rounded-lg" />)
                  : (openIssues.length ? openIssues : issues).slice(0, 3).map((issue) => (
                      <IssueRow key={issue.id} issue={issue} />
                    ))}
                {!issuesLoading && issues.length === 0 && (
                  <div className="tk-card flex flex-col items-start gap-3 p-5">
                    <p className="font-display text-lg font-semibold text-ink">No open quests right now</p>
                    <p className="text-sm font-bold text-ink-muted">
                      Spotted rubbish near you? Report it and it becomes the next quest.
                    </p>
                    <Link href="/signup" className="tk-btn tk-btn-sm tk-btn-leaf">
                      Report a spot
                    </Link>
                  </div>
                )}
                <p className="mt-1 text-sm font-bold text-ink-muted">
                  Log in to see quests near you on the full map.
                </p>
              </div>
            </div>
          </section>
        )}

        {/* 6. Rewards */}
        <section id="rewards" className="mx-auto max-w-6xl scroll-mt-6 px-5 pt-20 sm:px-6 lg:pt-24">
          <Eyebrow money>Rewards</Eyebrow>
          <SectionTitle className="mb-7">See what your work is worth</SectionTitle>
          <RewardsCalculator />
        </section>

        {/* 7. Community */}
        {(podium.length === 3 || TESTIMONIALS.length > 0) && (
          <section className="mx-auto max-w-6xl px-5 pt-20 sm:px-6 lg:pt-24">
            <Eyebrow>The community</Eyebrow>
            <SectionTitle className="mb-7">
              {podium.length === 3 ? "Top Warriors" : "From our Warriors"}
            </SectionTitle>
            <div className="flex flex-wrap gap-4">
              {podium.length === 3 && <Podium warriors={podium} />}
              {TESTIMONIALS.map((t) => (
                <figure key={t.name} className="tk-card m-0 flex min-w-0 flex-[1_1_280px] flex-col gap-4 p-5">
                  <blockquote className="font-display text-[21px] font-medium leading-snug text-ink">
                    “{t.quote}”
                  </blockquote>
                  <figcaption className="mt-auto flex items-center gap-2.5">
                    <span className="grid size-10 place-items-center rounded-full bg-lagoon-soft font-extrabold text-lagoon-ink">
                      {initials(t.name)}
                    </span>
                    <span>
                      <span className="block font-extrabold text-ink">{t.name}</span>
                      <span className="block text-sm font-bold text-ink-muted">{t.detail}</span>
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        {/* 8. FAQ */}
        <section id="faq" className="mx-auto max-w-3xl scroll-mt-6 px-5 pt-20 lg:pt-24">
          <SectionTitle className="mb-6 text-center">Questions people ask</SectionTitle>
          <div className="flex flex-col gap-2.5">
            {FAQ.map((f) => (
              <details key={f.q} className="tk-card group px-5 py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-display text-[19px] font-semibold text-ink [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <Icon name="chevron-down" size={20} className="shrink-0 text-ink-muted transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-2.5 text-base font-semibold leading-relaxed text-ink-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* 9. Closing call to action */}
        <section className="mx-auto max-w-6xl px-5 pb-20 pt-20 sm:px-6 lg:pt-24">
          <div className="flex flex-col items-center gap-5 rounded-xl bg-forest px-6 py-14 text-center text-on-forest">
            <LogoMark size={72} className="tk-pop" />
            <h2 className="max-w-lg font-display text-[clamp(1.9rem,4vw,2.9rem)] font-bold leading-tight">
              Your street gets cleaner. <span className="text-gold">You get paid.</span>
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
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 text-sm font-bold text-ink-muted sm:px-6">
          <span className="flex items-center gap-3">
            <LogoMark size={24} />© {new Date().getFullYear()} Tankas
          </span>
          <nav aria-label="Footer" className="flex flex-wrap gap-5">
            <Link href="/issues" className="hover:text-ink">Quests</Link>
            <Link href="/leaderboard" className="hover:text-ink">Leaderboard</Link>
            <a href="#faq" className="hover:text-ink">FAQ</a>
            <Link href="/signup" className="hover:text-ink">Sign up</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}

const STEP_TONE = {
  leaf: { badge: "bg-leaf text-on-leaf shadow-[0_3px_0_var(--leaf-edge)]", chip: "bg-leaf-soft text-leaf-ink" },
  lagoon: { badge: "bg-lagoon text-on-lagoon shadow-[0_3px_0_var(--lagoon-ink)]", chip: "bg-lagoon-soft text-lagoon-ink" },
  gold: { badge: "bg-gold text-on-gold shadow-[0_3px_0_var(--gold-edge)]", chip: "bg-gold-soft text-gold-ink" },
};

function Step({
  n,
  title,
  body,
  reward,
  tone,
  children,
}: {
  n: number;
  title: string;
  body: string;
  reward: string;
  tone: keyof typeof STEP_TONE;
  children: React.ReactNode;
}) {
  return (
    <li className="tk-card flex flex-col gap-3.5 p-5">
      <div className="flex items-center justify-between">
        <span className={cn("grid size-11 place-items-center rounded-full font-display text-xl font-bold", STEP_TONE[tone].badge)}>
          {n}
        </span>
        <span className={cn("rounded-full px-3 py-1.5 text-sm font-extrabold", STEP_TONE[tone].chip)}>{reward}</span>
      </div>
      <h3 className="font-display text-2xl font-semibold text-ink">{title}</h3>
      <p className="text-base font-semibold leading-relaxed text-ink-muted">{body}</p>
      {/* A slice of the real screen, for illustration only. */}
      <div aria-hidden className="mt-auto flex flex-col gap-2 rounded-md bg-surface-2 p-3">
        {children}
      </div>
    </li>
  );
}

function IssueRow({ issue }: { issue: Issue }) {
  const status = STATUS[issue.status] ?? STATUS.open;
  return (
    <Link
      href={`/issues/${issue.id}`}
      className="tk-card flex items-center gap-3 p-3 transition-colors hover:border-leaf-edge"
    >
      <span className="relative size-16 shrink-0 overflow-hidden rounded-md bg-surface-2">
        {issue.picture_url ? (
          <Image src={issue.picture_url} alt="" fill sizes="64px" className="object-cover" />
        ) : (
          <span className="grid size-full place-items-center">
            <Icon name="leaf" size={22} className="text-ink-muted" />
          </span>
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-display text-[17px] font-semibold text-ink">{issue.title}</span>
        <span className={cn("block text-sm font-bold", status.text)}>{status.label}</span>
      </span>
      {issue.points_assigned > 0 && (
        <span className="shrink-0 rounded-full bg-leaf-soft px-2.5 py-1 text-[13px] font-extrabold text-leaf-ink">
          +{issue.points_assigned}
        </span>
      )}
    </Link>
  );
}

function Podium({ warriors }: { warriors: Warrior[] }) {
  // Reads 2nd–1st–3rd so the winner sits centre and tallest.
  const order = [1, 0, 2];
  const height = ["h-[140px]", "h-[100px]", "h-[76px]"];
  return (
    <div className="tk-card flex min-w-0 flex-[1_1_340px] items-end gap-2.5 px-4 pt-5">
      {order.map((idx) => {
        const w = warriors[idx];
        const first = idx === 0;
        const name = w.display_name || w.username;
        return (
          <Link key={w.user_id} href={`/warriors/${w.user_id}`} className="flex min-w-0 flex-1 flex-col items-center gap-2">
            <span
              className={cn(
                "grid place-items-center rounded-full bg-surface-2 font-extrabold text-ink-muted ring-[3px]",
                first ? "size-16 text-lg" : "size-13",
                TIER[w.badge_tier]?.ring ?? TIER.bronze.ring,
              )}
            >
              {initials(name)}
            </span>
            <span className="w-full truncate text-center text-sm font-extrabold text-ink">{name}</span>
            <span
              className={cn(
                "flex w-full flex-col items-center justify-center rounded-t-md",
                height[idx],
                first ? "bg-gold text-on-gold" : "bg-surface-2 text-ink",
              )}
            >
              <span className="font-display text-2xl font-bold">{w.rank}</span>
              <span className={cn("text-[13px] font-extrabold", !first && "text-ink-muted")}>
                {w.total_points.toLocaleString()} pts
              </span>
            </span>
          </Link>
        );
      })}
    </div>
  );
}

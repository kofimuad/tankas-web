import { Icon } from "@/components/ui/icon";
import {
  formatPoints,
  nextTierLabel,
  pointsToNextTier,
  tierForPoints,
  TIER,
  tierProgress,
} from "@/lib/design";
import { cn } from "@/lib/utils";

/**
 * The points headline on a forest card. Doubles as the tier-progress meter, so
 * the two numbers that drive the reward loop sit in one place.
 */
export function TierHero({ points }: { points: number }) {
  const tier = tierForPoints(points);
  const remaining = pointsToNextTier(points);
  const next = nextTierLabel(points);
  const pct = tierProgress(points);

  return (
    <section className="flex flex-col gap-3.5 rounded-xl bg-forest p-5 text-on-forest">
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-col gap-1">
          <p className="text-xs font-extrabold uppercase tracking-[0.06em] text-on-forest-muted">
            {TIER[tier].label} Warrior
          </p>
          <p className="flex items-baseline gap-1.5">
            <span className="numeric text-[44px] font-bold leading-none">
              {formatPoints(points)}
            </span>
            <span className="text-sm font-extrabold text-on-forest-muted">pts</span>
          </p>
        </div>
        <span
          className={cn(
            "grid size-14 shrink-0 place-items-center rounded-full shadow-[0_4px_0_rgb(0_0_0/0.25)]",
            TIER[tier].fill,
            TIER[tier].onFill,
          )}
        >
          <Icon name="medal" size={28} />
        </span>
      </div>

      <div
        className="h-2.5 w-full overflow-hidden rounded-full bg-white/12"
        role="progressbar"
        aria-valuenow={Math.round(pct)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={next ? `Progress to ${next} tier` : "Highest tier reached"}
      >
        <div
          className="h-full rounded-full bg-gold transition-[width] duration-700"
          style={{ width: `${pct}%` }}
        />
      </div>

      <p className="text-sm font-bold text-on-forest-muted">
        {remaining && next
          ? `${formatPoints(remaining)} pts to ${next}`
          : "Highest tier reached"}
      </p>
    </section>
  );
}

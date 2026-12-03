import { Icon, type IconName } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

// An illustration of the Today screen for the landing hero. It is decorative:
// the people and amounts in it are examples, so it is hidden from screen readers.

const QUESTS: { icon: IconName; label: string; reward: string; tile: string; money?: boolean }[] = [
  { icon: "camera", label: "Report a spot", reward: "+15", tile: "bg-leaf text-on-leaf shadow-[0_3px_0_var(--leaf-edge)]" },
  { icon: "users", label: "Join a cleanup", reward: "10–60", tile: "bg-lagoon text-on-lagoon shadow-[0_3px_0_var(--lagoon-ink)]" },
  { icon: "recycle", label: "Deliver to a depot", reward: "GHS 2/kg", tile: "bg-gold text-on-gold shadow-[0_3px_0_var(--gold-edge)]", money: true },
];

export function HeroPhone() {
  return (
    <div aria-hidden className="relative mx-auto h-[540px] w-[300px] select-none">
      <div className="absolute inset-0 origin-bottom -rotate-3 rounded-t-[44px] bg-[#06110a] px-3 pt-3 shadow-[0_30px_60px_rgba(0,0,0,0.35)]">
        <div className="flex h-full flex-col gap-3 overflow-hidden rounded-t-[34px] bg-canvas px-4 pt-5 text-ink">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-ink-muted">Good morning</p>
              <p className="font-display text-[22px] font-semibold leading-tight">Ama</p>
            </div>
            <span className="grid size-[38px] place-items-center rounded-full bg-gold text-[13px] font-extrabold text-on-gold ring-2 ring-gold ring-offset-[3px] ring-offset-canvas">
              AM
            </span>
          </div>

          <div className="flex gap-1.5 text-xs font-extrabold">
            <span className="rounded-full bg-ember-soft px-2.5 py-1 text-ember-ink">6 wk streak</span>
            <span className="rounded-full bg-gold-soft px-2.5 py-1 text-gold-ink">1,240 pts</span>
            <span className="rounded-full bg-leaf-soft px-2.5 py-1 text-leaf-ink">Gold</span>
          </div>

          <div className="rounded-lg bg-forest p-3.5 text-on-forest">
            <p className="text-xs font-bold text-on-forest-muted">This week</p>
            <div className="mt-2 flex gap-1.5">
              {Array.from({ length: 7 }, (_, i) => (
                <span key={i} className={cn("h-2 flex-1 rounded", i < 4 ? "bg-gold" : "bg-white/15")} />
              ))}
            </div>
          </div>

          <p className="mt-0.5 font-display text-base font-semibold">Ways to earn today</p>
          {QUESTS.map((q) => (
            <div key={q.label} className="flex items-center gap-2.5 rounded-[16px] border-2 border-border bg-surface p-2.5">
              <span className={cn("grid size-9 place-items-center rounded-sm", q.tile)}>
                <Icon name={q.icon} size={18} />
              </span>
              <span className="flex-1 text-sm font-extrabold">{q.label}</span>
              <span className={cn("text-[13px] font-extrabold", q.money ? "text-gold-ink" : "text-leaf-ink")}>
                {q.reward}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="absolute -left-5 top-28 lg:-left-36 flex -rotate-[4deg] items-center gap-2 rounded-[16px] bg-surface px-3.5 py-2.5 text-ink shadow-[0_12px_28px_rgba(16,35,26,0.3)] motion-safe:animate-[tk-pop_0.5s_ease-out_0.4s_both]">
        <span className="grid size-[30px] place-items-center rounded-full bg-leaf text-on-leaf">
          <Icon name="check-plain" size={16} strokeWidth={2.5} />
        </span>
        <span>
          <span className="block font-display text-[17px] font-semibold leading-tight">+40 pts</span>
          <span className="block text-xs font-bold text-ink-muted">Cleanup verified</span>
        </span>
      </div>

      <div className="absolute -right-5 top-[290px] lg:-right-32 flex rotate-3 items-center gap-2 rounded-[16px] bg-gold px-3.5 py-2.5 text-on-gold shadow-[0_4px_0_var(--gold-edge),0_12px_28px_rgba(0,0,0,0.3)] motion-safe:animate-[tk-pop_0.5s_ease-out_0.8s_both]">
        <Icon name="cedi" size={22} />
        <span>
          <span className="block font-display text-[17px] font-semibold leading-tight">GHS 16.80</span>
          <span className="block text-xs font-extrabold">Sent to MTN MoMo</span>
        </span>
      </div>
    </div>
  );
}

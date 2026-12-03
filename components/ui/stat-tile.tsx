import { Icon, type IconName } from "@/components/ui/icon";
import { TONE, type Tone } from "@/lib/design";
import { cn } from "@/lib/utils";

export function StatTile({
  icon,
  value,
  label,
  tone = "leaf",
  className,
}: {
  icon: IconName;
  value: string | number;
  label: string;
  tone?: Tone;
  className?: string;
}) {
  return (
    <div className={cn("tk-card flex flex-col gap-1.5 p-3.5", className)}>
      <span className={cn("grid size-[34px] place-items-center rounded-sm", TONE[tone].soft)}>
        <Icon name={icon} size={18} className={TONE[tone].ink} />
      </span>
      <p className="numeric text-2xl font-semibold leading-7 text-ink">{value}</p>
      <p className="text-xs font-extrabold text-ink-muted">{label}</p>
    </div>
  );
}

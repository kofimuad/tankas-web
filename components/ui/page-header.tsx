import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

/** Screen title block: Fredoka title, muted line under it, actions on the right. */
export function PageHeader({
  title,
  subtitle,
  actions,
  className,
}: {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("flex items-start justify-between gap-3", className)}>
      <div className="min-w-0">
        <h1 className="font-display text-[26px] font-semibold leading-[30px] text-ink lg:text-[34px] lg:leading-[38px]">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1 text-sm font-semibold text-ink-muted">{subtitle}</p>
        )}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </header>
  );
}

/** Round icon button used for back, share and other header actions. */
export function RoundButton({
  href,
  onClick,
  label,
  icon,
  className,
}: {
  href?: string;
  onClick?: () => void;
  label: string;
  icon: React.ComponentProps<typeof Icon>["name"];
  className?: string;
}) {
  const cls = cn(
    "grid size-11 shrink-0 place-items-center rounded-full border-2 border-border bg-surface text-ink transition-colors hover:bg-surface-2",
    className,
  );
  return href ? (
    <Link href={href} aria-label={label} className={cls}>
      <Icon name={icon} size={22} />
    </Link>
  ) : (
    <button type="button" onClick={onClick} aria-label={label} className={cls}>
      <Icon name={icon} size={22} />
    </button>
  );
}

/** Map | List switch shared by the map and the issues feed. */
export function ViewToggle({ current }: { current: "map" | "list" }) {
  const item = (key: "map" | "list", href: string, icon: "map" | "list", label: string) => (
    <Link
      href={href}
      aria-label={label}
      aria-current={current === key ? "page" : undefined}
      className={cn(
        "grid h-9 w-10 place-items-center rounded-full transition-colors",
        current === key ? "bg-leaf text-on-leaf" : "text-ink-muted hover:text-ink",
      )}
    >
      <Icon name={icon} size={18} />
    </Link>
  );
  return (
    <nav aria-label="View" className="flex rounded-full bg-surface-2 p-[3px]">
      {item("map", "/map", "map", "Map view")}
      {item("list", "/issues", "list", "List view")}
    </nav>
  );
}

/** Empty or zero-result state inside a card. */
export function EmptyCard({
  icon,
  children,
  action,
}: {
  icon: React.ComponentProps<typeof Icon>["name"];
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="tk-card flex flex-col items-center gap-2.5 px-6 py-12 text-center">
      <span className="grid size-14 place-items-center rounded-full bg-leaf-soft">
        <Icon name={icon} size={28} className="text-leaf-ink" />
      </span>
      <p className="text-base font-semibold text-ink-muted">{children}</p>
      {action}
    </div>
  );
}

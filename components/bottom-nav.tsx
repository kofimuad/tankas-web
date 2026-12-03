"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

// Four destinations around the raised Report action, as in design/tankas.pen.
// Map also lights up on the list view of issues; Profile lives behind the
// avatar on Today.
const items: { href: string; icon: IconName; label: string; also?: string[] }[] = [
  { href: "/dashboard", icon: "home", label: "Today", also: ["/collections", "/profile", "/pledges"] },
  { href: "/map", icon: "map", label: "Map", also: ["/issues", "/groups"] },
  { href: "/leaderboard", icon: "trophy", label: "Ranks", also: ["/warriors"] },
  { href: "/redeem", icon: "wallet", label: "Wallet" },
];

/** Floating tab bar. Report sits in the middle as a raised leaf button. */
export function BottomNav() {
  const pathname = usePathname();
  const under = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const isActive = (item: (typeof items)[number]) =>
    under(item.href) || (item.also ?? []).some(under);

  const tab = (item: (typeof items)[number]) => {
    const active = isActive(item);
    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={active ? "page" : undefined}
        className={cn(
          "flex h-full min-w-0 flex-1 flex-col items-center justify-center gap-[3px] rounded-md transition-colors",
          active ? "bg-leaf-soft text-leaf-ink" : "text-ink-muted hover:bg-surface-2",
        )}
      >
        <Icon name={item.icon} size={24} />
        <span className="text-xs font-extrabold leading-none">{item.label}</span>
      </Link>
    );
  };

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-50 px-4 pb-[calc(var(--tabbar-gap)+env(safe-area-inset-bottom,0px))] lg:hidden"
    >
      <div className="mx-auto flex h-[var(--tabbar-capsule)] max-w-md items-center gap-1 rounded-xl border-2 border-border bg-surface p-2 shadow-float">
        {items.slice(0, 2).map(tab)}

        <div className="flex h-full flex-1 items-center justify-center">
          <Link
            href="/report"
            aria-label="Report an issue"
            className="grid size-[60px] place-items-center rounded-full bg-leaf text-on-leaf shadow-[0_4px_0_var(--leaf-edge)] transition-transform active:translate-y-1 active:shadow-none"
          >
            <Icon name="plus" size={28} strokeWidth={2.4} />
          </Link>
        </div>

        {items.slice(2).map(tab)}
      </div>
    </nav>
  );
}

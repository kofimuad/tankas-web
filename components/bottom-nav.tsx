"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

// Four destinations around the raised Report action, as in design/tankas.pen.
// Map also lights up on the list view of issues; Profile lives behind the
// avatar on Today. `slot` is the tab's position among the bar's five equal
// slots (the Report button takes slot 2).
const items: { href: string; icon: IconName; label: string; slot: number; also?: string[] }[] = [
  { href: "/dashboard", icon: "home", label: "Today", slot: 0, also: ["/collections", "/profile", "/pledges"] },
  { href: "/map", icon: "map", label: "Map", slot: 1, also: ["/issues", "/groups"] },
  { href: "/leaderboard", icon: "trophy", label: "Ranks", slot: 3, also: ["/warriors"] },
  { href: "/redeem", icon: "wallet", label: "Wallet", slot: 4 },
];

/** Floating tab bar. Report sits in the middle as a raised leaf button. */
export function BottomNav() {
  const pathname = usePathname();
  // The tab the user just tapped lights up straight away, before the next
  // page has loaded; it hands back to the URL once navigation lands.
  const [tapped, setTapped] = useState<{ href: string; from: string } | null>(null);
  const pending = tapped && tapped.from === pathname ? tapped.href : null;

  const under = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const current = pending
    ? items.find((i) => i.href === pending)
    : items.find((i) => under(i.href) || (i.also ?? []).some(under));

  const tab = (item: (typeof items)[number]) => {
    const active = item === current;
    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={() => !active && setTapped({ href: item.href, from: pathname })}
        aria-current={active ? "page" : undefined}
        className={cn(
          "relative z-10 flex h-full min-w-0 flex-1 flex-col items-center justify-center gap-[3px] rounded-md transition-[color,transform] duration-200 active:scale-90",
          active ? "text-leaf-ink" : "text-ink-muted hover:text-ink",
        )}
      >
        {/* Re-keyed on activation so the icon bounces each time it is picked. */}
        <span key={active ? "on" : "off"} className={cn("flex", active && "tk-tab-pop")}>
          <Icon name={item.icon} size={24} strokeWidth={active ? 2.4 : 2} />
        </span>
        <span className="text-xs font-extrabold leading-none">{item.label}</span>
      </Link>
    );
  };

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-50 px-4 pb-[calc(var(--tabbar-gap)+env(safe-area-inset-bottom,0px))] lg:hidden"
    >
      <div className="relative mx-auto flex h-[var(--tabbar-capsule)] max-w-md items-center gap-1 rounded-xl border-2 border-border bg-surface p-2 shadow-float">
        {/* One highlight that slides between tabs instead of each tab
            switching its own background on and off. Slots are a fifth of the
            inner width less the four 4px gaps; translate steps one slot plus
            one gap per position. */}
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-y-2 left-2 rounded-md bg-leaf-soft transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.3,1.3,0.5,1)]",
            current ? "opacity-100" : "opacity-0",
          )}
          style={{
            width: "calc((100% - 16px - 16px) / 5)",
            transform: `translateX(calc(${current?.slot ?? 0} * (100% + 4px)))`,
          }}
        />

        {items.slice(0, 2).map(tab)}

        <div className="relative z-10 flex h-full flex-1 items-center justify-center">
          <Link
            href="/report"
            aria-label="Report an issue"
            className="grid size-[60px] place-items-center rounded-full bg-leaf text-on-leaf shadow-[0_4px_0_var(--leaf-edge)] transition-[transform,box-shadow] duration-150 hover:-translate-y-0.5 hover:shadow-[0_6px_0_var(--leaf-edge)] active:translate-y-1 active:shadow-none"
          >
            <Icon name="plus" size={28} strokeWidth={2.4} />
          </Link>
        </div>

        {items.slice(2).map(tab)}
      </div>
    </nav>
  );
}

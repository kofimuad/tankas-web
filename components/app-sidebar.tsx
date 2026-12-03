"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { Icon, type IconName } from "@/components/ui/icon";
import { Logo } from "@/components/logo";
import { TIER, initials, tierForPoints } from "@/lib/design";
import { cn } from "@/lib/utils";

type NavItem = { href: string; icon: IconName; label: string };
type NavGroup = { label: string; items: NavItem[] };

const groups: NavGroup[] = [
  {
    label: "Discover",
    items: [
      { href: "/dashboard", icon: "home", label: "Today" },
      { href: "/issues", icon: "list", label: "Issues" },
      { href: "/map", icon: "map", label: "Map" },
      { href: "/warriors", icon: "users", label: "Warriors" },
    ],
  },
  {
    label: "Act",
    items: [
      { href: "/report", icon: "camera", label: "Report" },
      { href: "/collections", icon: "recycle", label: "Collections" },
      { href: "/pledges", icon: "pledge", label: "My pledges" },
    ],
  },
  {
    label: "Earn",
    items: [
      { href: "/leaderboard", icon: "trophy", label: "Leaderboards" },
      { href: "/redeem", icon: "wallet", label: "Wallet & rewards" },
    ],
  },
];

// Gated on role to mirror the backend's `require_admin` guard.
const adminGroup: NavGroup = {
  label: "Admin",
  items: [
    { href: "/admin", icon: "dashboard", label: "Overview" },
    { href: "/admin/issues", icon: "shield", label: "Moderation" },
    { href: "/admin/users", icon: "users", label: "Users" },
  ],
};

export function AppSidebar() {
  const pathname = usePathname();
  const { user } = useAuth();
  const visible = user?.role === "admin" ? [...groups, adminGroup] : groups;
  const tier = tierForPoints(user?.total_points ?? 0);

  return (
    <aside className="sticky top-0 hidden h-screen w-65 shrink-0 flex-col gap-6 border-r-2 border-border bg-surface px-4 py-5 lg:flex">
      <Link href="/dashboard" aria-label="Tankas home" className="px-1.5 text-ink">
        <Logo size={34} />
      </Link>

      <nav aria-label="Primary" className="flex flex-1 flex-col gap-6 overflow-y-auto">
        {visible.map((group) => (
          <div key={group.label} className="flex flex-col gap-[3px]">
            <p className="mb-1 px-2 text-xs font-extrabold uppercase tracking-[0.06em] text-ink-muted">
              {group.label}
            </p>
            {group.items.map((item) => {
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group flex items-center gap-3 rounded-md px-3 py-2.5 text-[15px] font-extrabold transition-[color,background-color,transform] duration-200 active:scale-[0.97]",
                    active
                      ? "bg-leaf-soft text-leaf-ink"
                      : "text-ink-muted hover:bg-surface-2 hover:text-ink",
                  )}
                >
                  <span
                    key={active ? "on" : "off"}
                    className={cn(
                      "flex transition-transform duration-200",
                      active ? "tk-tab-pop" : "group-hover:translate-x-0.5",
                    )}
                  >
                    <Icon name={item.icon} size={20} />
                  </span>
                  {item.label}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {user && (
        <Link
          href="/profile"
          className="tk-card flex items-center gap-2.5 p-2.5 transition-colors hover:bg-surface-2"
        >
          <span
            className={cn(
              "grid size-10 shrink-0 place-items-center rounded-full font-display text-sm font-semibold",
              TIER[tier].fill,
              TIER[tier].onFill,
            )}
          >
            {initials(user.display_name || user.username)}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-extrabold text-ink">
              {user.display_name || user.username}
            </span>
            <span className="block text-xs font-bold text-ink-muted">
              {TIER[tier].label} · {user.total_points.toLocaleString()} pts
            </span>
          </span>
        </Link>
      )}
    </aside>
  );
}


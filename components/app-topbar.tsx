"use client";

import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { ThemeToggle } from "@/components/theme-toggle";

export function AppTopbar() {
  return (
    <header className="sticky top-0 z-40 flex h-18 shrink-0 items-center justify-between gap-5 border-b-2 border-border bg-surface px-8">
      <label className="flex h-11 w-85 items-center gap-2.5 rounded-full border-2 border-border bg-canvas px-4">
        <Icon name="search" size={18} className="shrink-0 text-ink-muted" />
        <input
          type="search"
          placeholder="Search issues, places, warriors…"
          className="min-w-0 flex-1 bg-transparent text-sm font-semibold text-ink outline-none placeholder:text-ink-muted"
        />
      </label>

      <div className="flex items-center gap-2.5">
        <Link href="/report" className="tk-btn tk-btn-leaf tk-btn-sm">
          <Icon name="plus" size={18} strokeWidth={2.4} />
          Report a spot
        </Link>
        <button
          type="button"
          aria-label="Notifications"
          className="grid size-11 place-items-center rounded-full border-2 border-border bg-surface text-ink transition-colors hover:bg-surface-2"
        >
          <Icon name="bell" size={20} />
        </button>
        <ThemeToggle />
      </div>
    </header>
  );
}

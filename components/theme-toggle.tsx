"use client";

import { useTheme } from "next-themes";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

/**
 * Which glyph shows is decided by CSS off the `.dark` class on <html>, not by
 * React state — so there is no mount flag, no hydration mismatch and no
 * cascading render. `resolvedTheme` is only read inside the click handler.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <button
      type="button"
      aria-label="Toggle colour theme"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className={cn(
        "grid size-11 place-items-center rounded-full border-2 border-border bg-surface text-ink transition-colors hover:bg-surface-2",
        className,
      )}
    >
      <Icon name="moon" size={20} className="block dark:hidden" />
      <Icon name="sun" size={20} className="hidden dark:block" />
    </button>
  );
}

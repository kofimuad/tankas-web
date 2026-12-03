"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

type Item = { href: `#${string}`; label: string };

// The landing page's in-page links. The section in view gets a lit label and
// a gold underline that grows in; the scroll itself is smooth via globals.css.
export function SectionNav({ items }: { items: Item[] }) {
  const [current, setCurrent] = useState<string | null>(null);

  useEffect(() => {
    const sections = items
      .map((i) => document.getElementById(i.href.slice(1)))
      .filter((el): el is HTMLElement => Boolean(el));
    if (!sections.length) return;

    // A section counts as current while it crosses the band 30–40% down
    // the screen, so the highlight changes as a heading reaches reading height.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setCurrent(`#${e.target.id}`);
        }
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [items]);

  return (
    <nav aria-label="Sections" className="hidden items-center gap-1 text-[15px] font-extrabold md:flex">
      {items.map((item) => {
        const active = current === item.href;
        return (
          <a
            key={item.href}
            href={item.href}
            onClick={() => setCurrent(item.href)}
            aria-current={active ? "location" : undefined}
            className={cn(
              "group relative rounded-sm px-3 py-2 transition-[color,background-color,transform] duration-200 hover:bg-white/8 active:scale-95",
              active ? "text-on-forest" : "text-on-forest-muted hover:text-on-forest",
            )}
          >
            {item.label}
            <span
              aria-hidden
              className={cn(
                "absolute inset-x-3 -bottom-0.5 h-[3px] origin-left rounded-full bg-gold transition-transform duration-300 ease-out",
                active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-50",
              )}
            />
          </a>
        );
      })}
    </nav>
  );
}

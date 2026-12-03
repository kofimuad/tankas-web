"use client";

import { useState } from "react";
import Image from "next/image";
import { Icon } from "@/components/ui/icon";

// Drag (or use the arrow keys on) the range input to reveal the after photo.
export function BeforeAfter({ before, after, place }: { before: string; after: string; place: string }) {
  const [split, setSplit] = useState(50);

  return (
    <div className="relative h-[300px] overflow-hidden rounded-xl border-2 border-border bg-surface-2 sm:h-[400px]">
      <Image src={before} alt={`${place} before the cleanup`} fill sizes="(min-width: 1024px) 680px, 100vw" className="object-cover" />
      <div className="absolute inset-0" style={{ clipPath: `inset(0 0 0 ${split}%)` }}>
        <Image src={after} alt={`${place} after the cleanup`} fill sizes="(min-width: 1024px) 680px, 100vw" className="object-cover" />
      </div>

      <span className="absolute bottom-4 left-4 rounded-full bg-ink px-3 py-1.5 text-sm font-extrabold text-canvas">Before</span>
      <span className="absolute bottom-4 right-4 rounded-full bg-leaf px-3 py-1.5 text-sm font-extrabold text-on-leaf">After</span>

      <div aria-hidden className="pointer-events-none absolute inset-y-0 w-1 -translate-x-1/2 bg-white" style={{ left: `${split}%` }}>
        <span className="absolute top-1/2 left-1/2 grid size-[52px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-ink shadow-float">
          <Icon name="chevron-left" size={18} className="-mr-1.5" />
          <Icon name="chevron-right" size={18} className="-ml-1.5" />
        </span>
      </div>

      <input
        type="range"
        min={0}
        max={100}
        value={split}
        onChange={(e) => setSplit(Number(e.target.value))}
        aria-label="Compare before and after"
        className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
      />
    </div>
  );
}

import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { createElement } from "react";
import { ICONS } from "@/components/ui/icon-data";
import { MARK } from "@/components/logo";

// Shared pieces for the next/og link-preview images. next/og (Satori) cannot
// read CSS variables or woff2, so colours are hex and the fonts are static
// woff files in assets/og (OFL, from Fontsource).

export const OG_SIZE = { width: 1200, height: 630 };

export const C = {
  forest: "#0b3d24",
  onForest: "#eaf6ee",
  onForestMuted: "#a9cbb6",
  canvas: "#f5f8f2",
  surface: "#ffffff",
  ink: "#10231a",
  inkMuted: "#4f6357",
  leaf: "#38e07b",
  leafEdge: "#1fa859",
  onLeaf: "#06110a",
  gold: "#ffc233",
  goldEdge: "#d99a00",
  onGold: "#2b1d00",
  ember: "#ff6b3d",
  onEmber: "#2a0d02",
  lagoon: "#2da8ff",
  onLagoon: "#021a2e",
  bronze: "#c77a3a",
  silver: "#a3afb8",
};

export async function ogFonts() {
  const dir = join(process.cwd(), "assets/og");
  const [f600, f700, n600, n700] = await Promise.all(
    [
      "fredoka-latin-600-normal.woff",
      "fredoka-latin-700-normal.woff",
      "nunito-latin-600-normal.woff",
      "nunito-latin-700-normal.woff",
    ].map((f) => readFile(join(dir, f))),
  );
  return [
    { name: "Fredoka", data: f600, weight: 600 as const, style: "normal" as const },
    { name: "Fredoka", data: f700, weight: 700 as const, style: "normal" as const },
    { name: "Nunito", data: n600, weight: 600 as const, style: "normal" as const },
    { name: "Nunito", data: n700, weight: 700 as const, style: "normal" as const },
  ];
}

/** Fetch a remote picture as a data URL so a slow or missing image never breaks the card. */
export async function fetchImage(url: string | null | undefined): Promise<string | null> {
  if (!url) return null;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(4000) });
    const type = res.headers.get("content-type") ?? "";
    if (!res.ok || !/^image\/(jpeg|png|gif|webp)/.test(type)) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.byteLength > 4 * 1024 * 1024) return null;
    return `data:${type.split(";")[0]};base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}

export function OgIcon({
  name,
  size,
  color,
  strokeWidth = 2,
}: {
  name: keyof typeof ICONS;
  size: number;
  color: string;
  strokeWidth?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {ICONS[name].map(([tag, attrs], i) => createElement(tag, { key: i, ...attrs }))}
    </svg>
  );
}

export function OgMark({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      <path d={MARK.pin} fill={C.leafEdge} transform="translate(0 3)" />
      <path d={MARK.pin} fill={C.leaf} />
      <path d={MARK.leaf} fill={C.onLeaf} />
      <path d={MARK.vein} stroke={C.leaf} strokeWidth="3" strokeLinecap="round" />
      <path d={MARK.spark} fill={C.gold} />
    </svg>
  );
}

/** Mark plus "tankas" set in Fredoka. */
export function OgLogo({ size = 56, color = C.onForest }: { size?: number; color?: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: size * 0.2 }}>
      <OgMark size={size} />
      <div style={{ fontFamily: "Fredoka", fontWeight: 700, fontSize: size * 0.8, color, letterSpacing: -1 }}>
        tankas
      </div>
    </div>
  );
}

export function initialsOf(name: string) {
  return (
    name
      .split(/[\s._-]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]!.toUpperCase())
      .join("") || "?"
  );
}

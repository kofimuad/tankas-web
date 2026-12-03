import { MARK } from "@/components/logo";

// The Leaf Pin on a forest tile, drawn for next/og image routes (app icon and
// link preview). Hex values because next/og cannot read CSS variables.
export const FOREST = "#0b3d24";
export const LEAF = "#38e07b";

export function LeafMark({ size, radius }: { size: number; radius: number }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        background: FOREST,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <svg width={size * 0.66} height={size * 0.66} viewBox="0 0 64 64" fill="none">
        <path d={MARK.pin} fill="#1fa859" transform="translate(0 3)" />
        <path d={MARK.pin} fill={LEAF} />
        <path d={MARK.leaf} fill="#06110a" />
        <path d={MARK.vein} stroke={LEAF} strokeWidth="3" strokeLinecap="round" />
        <path d={MARK.spark} fill="#ffc233" />
      </svg>
    </div>
  );
}

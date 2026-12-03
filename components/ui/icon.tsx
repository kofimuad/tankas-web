import { createElement } from "react";
import { ICONS } from "@/components/ui/icon-data";

export type IconName = keyof typeof ICONS;

/**
 * Every icon in the app, drawn from the Tankas set in design/icons.
 * Screens reference `<Icon name="..." />`, so the set swaps in one place.
 */
export function Icon({
  name,
  size = 20,
  className,
  strokeWidth = 2,
  label,
}: {
  name: IconName;
  size?: number;
  className?: string;
  strokeWidth?: number;
  /** Give icons that carry meaning on their own a label; others stay hidden from screen readers. */
  label?: string;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      {ICONS[name].map(([tag, attrs], i) => createElement(tag, { key: i, ...attrs }))}
    </svg>
  );
}

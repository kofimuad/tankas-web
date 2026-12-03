import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { ThemeToggle } from "@/components/theme-toggle";
import { LogoMark } from "@/components/logo";

/** Shared chrome for the signed-out screens: brand mark, title, card body. */
export function AuthLayout({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <div className="flex justify-end p-4">
        <ThemeToggle />
      </div>

      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-7 px-6 pb-16">
        <div className="flex flex-col items-center gap-3.5">
          <Link href="/" aria-label="Tankas home">
            <LogoMark size={72} />
          </Link>
          {/* Scales with the viewport so titles like "Verify your email" stay
              on one line on phones; 30px is the ceiling on wider screens. */}
          <h1 className="whitespace-nowrap text-center font-display text-[length:clamp(22px,calc((100vw_-_48px)/12),30px)] font-semibold text-ink">
            {title}
          </h1>
          <p className="text-center text-base font-semibold text-ink-muted">{subtitle}</p>
        </div>

        {children}

        {footer && (
          <div className="flex items-center justify-center gap-1.5 text-sm font-bold">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

export function AuthField({
  label,
  icon,
  children,
  trailing,
}: {
  label: string;
  icon: React.ComponentProps<typeof Icon>["name"];
  children: React.ReactNode;
  trailing?: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm font-extrabold text-ink">
        {label}
      </span>
      <span className="tk-field">
        <Icon name={icon} size={20} className="shrink-0 text-ink-muted" />
        {children}
        {trailing}
      </span>
    </label>
  );
}

export const authInputClass =
  "min-w-0 flex-1 bg-transparent text-base font-semibold text-ink outline-none placeholder:font-medium placeholder:text-ink-muted";

export const authButtonClass =
  "tk-btn tk-btn-leaf w-full";

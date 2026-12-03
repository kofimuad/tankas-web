import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/site";
import { AuthProvider } from "@/lib/auth-context";
import { QueryProvider } from "@/components/providers/query-provider";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { Toaster } from "@/components/ui/sonner";

// Fredoka (display, numbers) and Nunito (text) are variable fonts shipped in
// app/fonts, so builds need no network and there is no swap-in flash. OFL.
const fredoka = localFont({
  src: "./fonts/Fredoka-Variable.woff2",
  weight: "300 700",
  variable: "--font-fredoka",
  display: "swap",
});

const nunito = localFont({
  src: "./fonts/Nunito-Variable.woff2",
  weight: "200 1000",
  variable: "--font-nunito",
  display: "swap",
});

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f8f2" },
    { media: "(prefers-color-scheme: dark)", color: "#0a1510" },
  ],
};

export const metadata: Metadata = {
  // Link previews need absolute image URLs; Next builds them from this.
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  title: {
    default: `${SITE_NAME} — ${SITE_TAGLINE}`,
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  keywords: ["ghana", "accra", "cleanup", "recycling", "momo", "volunteer", "tankas"],
  // WhatsApp, iMessage, Slack, Facebook and LinkedIn read these; the image
  // comes from app/opengraph-image.tsx (and per-issue / per-Warrior images).
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_GH",
    url: "/",
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
  },
  // X falls back to og:image for the picture.
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      // Page-to-page navigation stays instant; only in-page anchors glide.
      data-scroll-behavior="smooth"
      className={`${fredoka.variable} ${nunito.variable}`}
      suppressHydrationWarning
    >
      <body>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <QueryProvider>
            <AuthProvider>
              {children}
              <Toaster position="top-right" richColors />
            </AuthProvider>
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

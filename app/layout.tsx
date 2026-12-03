import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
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
  metadataBase: new URL("https://tankas.me"),
  title: "Tankas — Snap. Clean. Earn.",
  description:
    "Ghana's environmental cleanup coordination platform. Report issues, volunteer for cleanups, and earn rewards.",
  keywords: ["ghana", "environment", "cleanup", "volunteer", "tankas"],
  openGraph: {
    title: "Tankas — Snap. Clean. Earn.",
    description: "Ghana's environmental cleanup coordination platform.",
    type: "website",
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

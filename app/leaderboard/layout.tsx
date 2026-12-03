import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Leaderboards",
  description: "The top Tankas Warriors by points, kilos collected and cleanups.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}

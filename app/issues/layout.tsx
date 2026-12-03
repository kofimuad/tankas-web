import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Quests near you",
  description: "Open cleanup quests near you. Report, clean up and earn points and cedis.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}

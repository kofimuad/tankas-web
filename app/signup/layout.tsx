import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Join Tankas",
  description: "Create a free account. Report rubbish, join cleanups and earn cedis to your MoMo.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}

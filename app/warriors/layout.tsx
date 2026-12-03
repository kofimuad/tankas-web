import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Warriors",
  description: "The people cleaning up Ghana's streets on Tankas.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}

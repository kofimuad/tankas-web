import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Live map",
  description: "Open cleanup quests near you in Accra and across Ghana. Browse before you sign up.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}

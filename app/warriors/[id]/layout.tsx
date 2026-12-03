import type { Metadata } from "next";
import { previewApi } from "@/lib/api";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const w = await previewApi.getWarrior(id);
  if (!w) return { title: "Warrior" };

  const name = w.display_name || w.username;
  const title = `${name} on Tankas`;
  const description = `${Number(w.total_points).toLocaleString("en-GB")} pts, ${Math.round(Number(w.total_kg_collected) || 0)} kg collected and ${w.tasks_completed} cleanups so far. Join the cleanup on Tankas.`;
  return {
    title,
    description,
    openGraph: { title, description, siteName: "Tankas", type: "profile", url: `/warriors/${id}` },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default function WarriorLayout({ children }: { children: React.ReactNode }) {
  return children;
}

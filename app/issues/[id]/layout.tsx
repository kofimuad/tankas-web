import type { Metadata } from "next";
import { previewApi } from "@/lib/api";

// Server-side metadata so a shared issue link previews with its own title and
// photo. The page itself stays a client component.
export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const issue = await previewApi.getIssue(id);
  if (!issue) return { title: "Cleanup quest" };

  const reward = issue.points_assigned > 0 ? ` Worth ${issue.points_assigned} pts once it's cleaned.` : "";
  const description = `${issue.status === "resolved" ? "Cleaned up by Tankas Warriors." : "Help clear this spot."}${reward} Join on Tankas.`;
  return {
    title: issue.title,
    description,
    openGraph: { title: issue.title, description, siteName: "Tankas", type: "article", url: `/issues/${id}` },
    twitter: { card: "summary_large_image", title: issue.title, description },
  };
}

export default function IssueLayout({ children }: { children: React.ReactNode }) {
  return children;
}

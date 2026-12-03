// The site's public origin. Link previews (WhatsApp, iMessage, Slack, X)
// need absolute URLs for og:image and og:url, so this must be the address
// people actually share.
//
// Order: an explicit NEXT_PUBLIC_SITE_URL, then the host's own variables
// (Netlify sets URL for production and DEPLOY_PRIME_URL for previews; Vercel
// sets VERCEL_PROJECT_PRODUCTION_URL), then the production domain.
function resolveSiteUrl(): string {
  const netlify =
    process.env.CONTEXT === "production" ? process.env.URL : process.env.DEPLOY_PRIME_URL;
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ||
    netlify ||
    (vercel ? `https://${vercel}` : "") ||
    "https://tankas.me";
  return raw.replace(/\/+$/, "");
}

export const SITE_URL = resolveSiteUrl();

export const SITE_NAME = "Tankas";
export const SITE_TAGLINE = "Clean your street. Get paid for it.";
export const SITE_DESCRIPTION =
  "Report rubbish, join neighbourhood cleanups and earn points and cedis to your MoMo. Free to join in Ghana.";

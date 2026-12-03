// Editorial content for the landing page that the API does not provide.
// Both sections stay hidden until real material is added here: never ship
// made-up photos or quotes.

/** A verified cleanup shown as a before/after comparison. Put the photos in
 *  `public/landing/` and point `before` / `after` at them. */
export type CleanupShowcase = {
  before: string;
  after: string;
  place: string; // "Kaneshie, March 2026"
  warriors: number;
  kg: number;
  points: number; // points each Warrior earned
};

export const CLEANUP_SHOWCASE: CleanupShowcase | null = null;

/** Real words from Warriors or Collectors, with their permission. */
export type Testimonial = {
  quote: string;
  name: string;
  detail: string; // "Kaneshie · Gold tier" or "Makola · 210 kg delivered"
};

export const TESTIMONIALS: Testimonial[] = [];

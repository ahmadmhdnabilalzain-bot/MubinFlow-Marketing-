// A priced line's name in the reader's words. The order stores each
// line's description in English ("picture post on instagram, 15
// seconds"); this reads that back into parts the message files can
// word in either language. A line it does not know is left as written
// (a service's name is the agency's own words).
import { POSTING } from "./platforms";

export const PRESENTS = ["picture post", "carousel post", "reel",
  "short film", "story", "creator-style film"] as const;

export type LineName =
  | { kind: "piece"; present: string; platform: string; seconds: number | null }
  | { kind: "boosting" } | { kind: "study" } | { kind: "seo-geo" }
  | { kind: "plain" };

const PIECE = /^(.+) on ([a-z-]+)(?:, (\d+) seconds)?$/;

export function lineName(description: string): LineName {
  if (description === "Boosting of published pieces") {
    return { kind: "boosting" };
  }
  if (description === "SEO and GEO"
    || description === "SEO, GEO, AEO, AIO and SXO"
    || description === "SEO, GEO and related services") {
    return { kind: "seo-geo" };
  }
  if (description.startsWith("Study of your business")) {
    return { kind: "study" };
  }
  const m = PIECE.exec(description);
  const present = m?.[1];
  const platform = m?.[2];
  if (m && present && platform
    && (PRESENTS as readonly string[]).includes(present)
    && (POSTING as readonly string[]).includes(platform)) {
    return { kind: "piece", present, platform,
      seconds: m[3] ? Number(m[3]) : null };
  }
  return { kind: "plain" };
}

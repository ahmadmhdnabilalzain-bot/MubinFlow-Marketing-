// The platforms a client may tick: where posts are made.
import { notFound } from "next/navigation";

export const POSTING = ["instagram", "facebook", "tiktok", "youtube",
  "x", "linkedin", "snapchat", "google-business-profile"] as const;
export type Posting = (typeof POSTING)[number];

/** A platform in an address, or a page that does not exist. */
export function platformParam(raw: string): Posting {
  return (POSTING as readonly string[]).includes(raw)
    ? raw as Posting : notFound();
}

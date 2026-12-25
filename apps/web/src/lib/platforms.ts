// The platforms a client may tick: where posts are made.
import { notFound } from "next/navigation";

export const POSTING = ["instagram", "facebook", "tiktok", "youtube",
  "x", "linkedin", "snapchat", "google-business-profile"] as const;
export type Posting = (typeof POSTING)[number];

/** Signed in to on their own page, with no address to give first. */
export const SIGNED = ["threads", "google-ads"] as const;
export type Connectable = Posting | (typeof SIGNED)[number];

export const signsAlone = (p: string) =>
  (SIGNED as readonly string[]).includes(p);

/** What a social order may be ticked for: Threads is published to
 * through the posting service, with no address step. */
export const SOCIAL = [...POSTING, "threads"] as const;
export type Social = (typeof SOCIAL)[number];

/** A platform in an address, or a page that does not exist. */
export function platformParam(raw: string): Connectable {
  return (POSTING as readonly string[]).includes(raw) || signsAlone(raw)
    ? raw as Connectable : notFound();
}

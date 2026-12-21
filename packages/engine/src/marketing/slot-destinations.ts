// Where a slot of a released content calendar will show (LEDGER 4i):
// each platform its rows name, with the kind of output its content
// type makes. The right size of a piece is worked out from these.
import { z } from "zod";
import type { MarketingOutputKind } from "@payroll/contract";
import { marketingParse } from "./common";

const Body = z.object({
  postSlots: z.array(z.object({ id: z.string().min(1),
    platform: z.string().min(1) })),
  postContent: z.array(z.object({ id: z.string().min(1),
    contentType: z.string() })).optional(),
});

/** The kind of output a content type makes; a type that makes no
 * picture or film (text, a live stream) makes none. */
const KIND: Record<string, MarketingOutputKind> = {
  reel: "reel", short: "reel", "story-set": "story", static: "image",
  carousel: "image", video: "video",
};

const keyOf = (id: string) => id.replace(/_/g, "-");

/** The destinations of the slot `key` in a calendar body: every
 * platform that carries it, with each kind of output it makes. Empty
 * when the body cannot be read, the slot is not in it, or it makes no
 * picture or film. */
export function marketingSlotDestinationsOf(body: unknown, key: string):
  { platform: string; kind: MarketingOutputKind }[] {
  const p = marketingParse(Body, body);
  if (!p.ok) return [];
  const platforms = [...new Set(p.data.postSlots
    .filter((s) => keyOf(s.id) === key).map((s) => s.platform))];
  const kinds = [...new Set((p.data.postContent ?? [])
    .filter((c) => keyOf(c.id) === key).map((c) => KIND[c.contentType])
    .filter((k): k is MarketingOutputKind => k !== undefined))];
  return platforms.flatMap((platform) => kinds.map((kind) =>
    ({ platform, kind })));
}

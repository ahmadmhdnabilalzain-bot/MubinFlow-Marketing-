import { describe, expect, it } from "vitest";
// @ts-expect-error the loop's test kit is plain JavaScript
import { config as loopOf } from "../../../tools/lib/gen-loop-testkit.mjs";
import { liveWriter, type Post,
  type WriteRequest } from "../src";

const reel: WriteRequest = { id: "r1", kind: "reel", durationS: 18,
  slides: null, language: "en", topic: "safe cots" };
const good = { hook: "Sleep safe tonight", cover: "Safe cots, Dubai",
  beats: [{ t: 0, picture: "cot", voice: "Sleep safe", text: "Cot" },
    { t: 2, picture: "room", voice: "A cot for every night", text: "" }] };
/** The review of the loop: nothing to adjust, a reason per segment. */
const reviewOf = (body: string) => JSON.stringify({ adjustments: [],
  checked: [...body.matchAll(/## segment ([^\s\\]+)/g)].map((m) => ({
    segment: m[1], reason: "read" })) });
const asText = (t: string) => ({ status: 200, body: JSON.stringify({
  content: [{ type: "text", text: t }] }) });

/** Recorded model: replies in order; keeps what it was sent (the loop's
 * own review calls are answered and not counted). */
function recorded(replies: unknown[]) {
  const sent: { headers: Record<string, string>; body: string }[] = [];
  const post: Post = async (r) => {
    if (r.body.includes("Review against the same segments")) {
      return asText(reviewOf(r.body));
    }
    sent.push(r);
    const t = typeof replies[sent.length - 1] === "string"
      ? replies[sent.length - 1] : JSON.stringify(replies[sent.length - 1]);
    return { status: 200, body: JSON.stringify({
      content: [{ type: "text", text: t }] }) };
  };
  return { post, sent };
}
const make = (rec: ReturnType<typeof recorded>, key = "k") =>
  liveWriter({ key, direction: "Show the cot in use.", post: rec.post,
    loop: { config: loopOf(false) } });

describe("a story's prompt", () => {
  it("asks for frames, not a length in seconds", async () => {
    const story = { hook: "Sleep safe", cover: "Safe cots",
      beats: [0, 1, 2].map((t) => ({ t, picture: "cot", voice: "",
        text: "Cot" })) };
    const rec = recorded([story]);
    await make(rec).write({ ...reel, kind: "story", durationS: null,
      slides: 3 }).catch(() => undefined);
    expect(rec.sent[0]!.body).toContain("3 slides");
    expect(rec.sent[0]!.body).not.toContain("null seconds");
  });
});

import { describe, expect, it } from "vitest";
// @ts-expect-error the loop's test kit is plain JavaScript
import { config as loopOf } from "../../../tools/lib/gen-loop-testkit.mjs";
import { BeatsRefused, keyFrom, liveWriter, planPackage, type Post,
  type WriteRequest } from "../src";

const reel: WriteRequest = { id: "r1", kind: "reel", durationS: 18,
  slides: null, language: "en", topic: "safe cots" };
const good = { hook: "Sleep safe tonight", cover: "Safe cots, Dubai",
  beats: [{ t: 0, picture: "cot", voice: "Sleep safe", text: "Cot" },
    { t: 2, picture: "room", voice: "A cot for every night", text: "" }] };
const over = { ...good, beats: [{ ...good.beats[0]!,
  voice: "one two three four five six seven eight nine ten" },
  good.beats[1]!] };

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

describe("live writer", () => {
  it("is off without the key, and calls nothing", async () => {
    const rec = recorded([good]);
    await expect(make(rec, "").write(reel)).rejects.toThrow(/off/);
    expect(rec.sent).toHaveLength(0);
  });

  it("under the hold the plan stops at the draft (4ts)", async () => {
    const rec = recorded([good]);
    const w = liveWriter({ key: "k", direction: "d", post: rec.post,
      loop: { config: loopOf(true) } });
    await expect(w.write(reel)).rejects.toThrow(/review held/);
    expect(rec.sent).toHaveLength(1);
  });

  it("reads only MARKETING_CLAUDE_API_KEY", () => {
    expect(keyFrom({ ANTHROPIC_API_KEY: "x" })).toBeUndefined();
    expect(keyFrom({ MARKETING_CLAUDE_API_KEY: "m" })).toBe("m");
  });

  it("stays off, calling nothing, when only the shared key is set",
    async () => {
      const rec = recorded([good]);
      const env = { ANTHROPIC_API_KEY: "shared", CLAUDE_API_KEY: "other" };
      await expect(make(rec, keyFrom(env) ?? "").write(reel)).rejects
        .toThrow(/off/);
      expect(rec.sent).toHaveLength(0);
    });

  it("sends the direction, the schema and the key header", async () => {
    const rec = recorded([good]);
    expect(await make(rec).write(reel)).toEqual(good);
    expect(rec.sent[0]!.headers["x-api-key"]).toBe("k");
    expect(rec.sent[0]!.body).toContain("Show the cot in use.");
    expect(rec.sent[0]!.body).toContain("additionalProperties");
  });

  it("asks again with the faults when the beats break the checks",
    async () => {
      const rec = recorded([over, "not json", good]);
      expect(await make(rec).write(reel)).toEqual(good);
      expect(rec.sent).toHaveLength(3);
      expect(rec.sent[1]!.body).toContain("words in");
    });

  it("stops after two retries with the reason", async () => {
    const rec = recorded([over, over, over, good]);
    const err = await make(rec).write(reel).catch((e) => e);
    expect(err).toBeInstanceOf(BeatsRefused);
    expect((err as BeatsRefused).faults.join()).toMatch(/words in/);
    expect(rec.sent).toHaveLength(3);
  });

  it("refuses extra keys", async () => {
    const rec = recorded([{ ...good, extra: 1 }, good]);
    expect(await make(rec).write(reel)).toEqual(good);
    expect(rec.sent[1]!.body).toContain("wrong keys");
  });

  it("plans a month from recorded replies", async () => {
    const post: Post = async (r) => {
      if (r.body.includes("Review against the same segments")) {
        return asText(reviewOf(r.body));
      }
      const kind = /Write one (\w+)/.exec(r.body)![1];
      const w = kind === "picture" ? { ...good, beats: [good.beats[0]!] }
        : kind === "carousel" ? { ...good, beats: Array.from(
          { length: 5 }, (_, i) => ({ ...good.beats[0]!, t: i })) }
          : good;
      return { status: 200, body: JSON.stringify({
        content: [{ text: JSON.stringify(w) }] }) };
    };
    const specs = await planPackage("three-a-week",
      liveWriter({ key: "k", direction: "d", post,
        loop: { config: loopOf(false) } }), {}, ["x"], ["en"]);
    expect(specs).toHaveLength(12);
  });
});

// The watch confirms a rewrite in its own words; the code writes none.
import { describe, expect, it } from "vitest";
import { marketingWatched }
  from "../../../src/marketing/services/intake-watch-talk";
import { CLIENT, m2aRig } from "./m2a-kit";

const AT = "2026-12-26T09:00:00.000Z";
const refused = { ok: false, lost: false, reason: "it promised a price",
  words: "I will not let a price go out." };
const passed = (words: string) =>
  ({ ok: true, lost: false, reason: "", words });

async function twice(second: ReturnType<typeof passed>) {
  const r = await m2aRig();
  const out = { refused: 0,
    cur: { client: CLIENT, order: "ord-1" } as never };
  await marketingWatched(r.ports.store, out, refused, "It costs 5.", AT);
  await marketingWatched(r.ports.store, out, second, "We quote first.", AT);
  const l = await r.ports.store.list(CLIENT, "consult",
    (c) => c.channel === "intake-watch");
  if (!l.ok) throw new Error(l.message);
  return l.records[0]!.record;
}

describe("the live watch's confirmation", () => {
  it("is the watcher's own sentence", async () => {
    const words = "The rewrite says a quote comes first, so it may go.";
    const t = await twice(passed(words));
    expect([t.state, t.turns!.at(-1)!.text]).toEqual(["confirmed", words]);
  });
  it("is never filled in where the watcher said nothing", async () => {
    const t = await twice(passed(""));
    expect(t.state).toBe("answered");
    expect(t.turns!.map((x) => x.text).join(" ")).not.toContain("not lost");
  });
});

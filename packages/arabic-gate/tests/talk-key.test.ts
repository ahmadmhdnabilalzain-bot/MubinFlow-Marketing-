// A talk is keyed by the whole subject: two texts that begin alike do not
// share one, and a talk open under an earlier key is still found.
import { marketingTalkMemory, marketingTalkVerdict }
  from "@payroll/engine/marketing";
import { describe, expect, it } from "vitest";
import { ArabicTalks } from "../src/talks";

const now = () => "2026-12-27T00:00:00.000Z";
const head = "a".repeat(100);

describe("the key of an Arabic talk", () => {
  it("keeps two texts with one beginning apart", async () => {
    const shelf = marketingTalkMemory();
    await new ArabicTalks(`${head} one`, now, shelf).verdict("editor",
      "A fault.", "A fault.");
    expect(await new ArabicTalks(`${head} two`, now, shelf).all())
      .toEqual([]);
    expect(await new ArabicTalks(`${head} one`, now, shelf).all())
      .toHaveLength(1);
  });

  it("finds a talk left open under the earlier key", async () => {
    const shelf = marketingTalkMemory();
    const old = marketingTalkVerdict(undefined, { id: `${head}:editor`,
      client: "mubinflow-arabic", channel: "arabic-approve",
      opener: "arabic-editor", answerer: "copywriter", open: "A fault.",
      words: "A fault.", at: now() })!;
    await shelf.put(old);
    const got = await new ArabicTalks(`${head} one`, now, shelf).all();
    expect(got.map((t) => t.id)).toEqual([old.id]);
  });
});

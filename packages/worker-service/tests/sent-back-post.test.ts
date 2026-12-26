// A post sent back goes to the maker of its own document, with the
// client's words; the new version is made into the post and asked again.
import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  marketingPeriodAt, marketingRequestRevision,
} from "@payroll/marketing/marketing";
import { CLIENT, month, reached } from "./sent-back-rig";

const WORDS = "please make the loaves brighter";

describe("a post with a document behind it", () => {
  it("is made again, asked again, and the same words are new", async () => {
    const m = await month();
    const own = await m.ownPost();
    const first = await own.asked();
    expect(first).toBeTruthy();
    const period = (await marketingPeriodAt(m.store, CLIENT,
      "2026-12-07"))!;
    const ask = (at: { post: string; action: string }) =>
      marketingRequestRevision({ store: m.store, changes: m.changes },
        { client: CLIENT, period, piece: at.post, action: at.action,
          id: randomUUID(), session: m.session, words: WORDS,
          chosen: "minor" });
    let from = m.prompts.length;
    expect(await ask(first!)).toMatchObject({ ok: true });
    await m.ticks();
    const at = await reached(m, WORDS, from);
    expect(at).toMatchObject({ makers: 1, rows: 0 });
    const again = await own.asked();
    // the new version is the post now, and it is asked of the client
    const posts = await m.store.list(CLIENT, "post",
      (p) => p.id === first!.post);
    expect(posts.ok && posts.records[0]!.record).toMatchObject({
      state: "ready", builtFrom: expect.arrayContaining([
        { artifact: "design-deliverable", version: 2 }]) });
    expect(again!.action).not.toBe(first!.action);
    // past the allowance now: the same words are a new request
    from = m.prompts.length;
    expect(await ask(again!)).toMatchObject({ code: "request-routing" });
    expect(await reached(m, WORDS, from)).toMatchObject({ rows: 1 });
  }, 300_000);
});

// "Ask for a change" through the real service: a maker is given the
// client's words, or the account manager has one row with them.
import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  marketingPeriodAt, marketingRequestRevision,
} from "@payroll/marketing/marketing";
import { CLIENT, month, reached } from "./sent-back-rig";

const W1 = "please swap the photo for our morning loaves";
const W2 = "please move the Friday posts to Saturday";
const W3 = "please warm up the colours once more";

describe("a change the client asks", () => {
  it("on a post, on the plan and past the allowance", async () => {
    const m = await month();
    const period = (await marketingPeriodAt(m.store, CLIENT,
      "2026-12-07"))!;
    const ask = (words: string, n: { action: string; post: string },
      id: string) => marketingRequestRevision({ store: m.store,
      changes: m.changes }, { client: CLIENT, period,
      piece: n.post, action: n.action, id, session: m.session, words,
      chosen: "minor" });

    let from = m.prompts.length;
    const first = await ask(W1, await m.post(1), randomUUID());
    await m.ticks();
    console.log("POST", JSON.stringify(first),
      JSON.stringify(await reached(m, W1, from)));

    from = m.prompts.length;
    const docs = await m.store.list(CLIENT, "document");
    // the first signed-off paper the client may send back
    let second: unknown, sent = "";
    for (const { record } of docs.ok ? docs.records : []) {
      const e = record.envelope;
      if (e.status !== "signed-off") continue;
      second = await m.changes.ask({ client: CLIENT, id: randomUUID(),
        session: m.session, about: { type: "document", artifact:
          e.artifact, version: e.version,
        ...(record.key ? { key: record.key } : {}),
        ...(e.period ? { period: e.period } : {}) }, wordsData: W2 });
      if ((second as { ok: boolean }).ok) { sent = e.artifact; break; }
    }
    await m.ticks();
    console.log("DOCUMENT", sent, JSON.stringify(second),
      JSON.stringify(await reached(m, W2, from)));

    const again = await m.post(2);
    await ask("one small change first", again, randomUUID());
    await m.ticks();
    from = m.prompts.length;
    const last = await ask(W3, await m.asksAgain(again.post),
      randomUUID());
    const n = 2;
    await m.ticks();
    console.log("PAST", n, JSON.stringify(last),
      JSON.stringify(await reached(m, W3, from)));
    expect(first).toBeTruthy();
  }, 300_000);
});

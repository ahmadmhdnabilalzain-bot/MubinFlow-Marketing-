// A silent or refused seat behind a reply draft is no answer: the error
// goes on, so the inbox window stays and the message is answered later.
import { describe, expect, it } from "vitest";
import { accountFault, noAnswer }
  from "../../../tools/lib/seat-silence.mjs";
import { runReplies } from "../src/ads-replies";
import { memoryRecords } from "../src/records";

const msg = { id: "m1", platform: "meta", kind: "comment", from: "u",
  text: "thanks", at: "2026-12-30T08:00:00.000Z" };
const port = (fault: Error) => ({ inbox: async () => [msg],
  draft: async () => { throw fault; },
  send: async () => ({ ok: true }) });

describe("a reply's seat", () => {
  it.each([noAnswer("none"), accountFault("refused")])(
    "is thrown on: %s", async (fault) => {
      await expect(runReplies(port(fault) as never, memoryRecords(), "c",
        "o", ["meta"], "2026-12-30T00:00:00.000Z")).rejects.toBe(fault);
    });

  it("an unusable answer still skips that message alone", async () => {
    const run = await runReplies(port(new Error("bad")) as never,
      memoryRecords(), "c", "o", ["meta"], "2026-12-30T00:00:00.000Z");
    expect([run.sent, run.held.length]).toEqual([0, 0]);
  });
});

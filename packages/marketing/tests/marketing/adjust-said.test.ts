// A change the client asks of their site is kept in their own words, so
// the maker reads them beside our summary.
import { describe, expect, it } from "vitest";
import { marketingAdjustChat } from "../../src/marketing";
import { adjustWorld } from "./lines-first-rig";

const WORDS = "no, that phone number is far too tiny for me";

describe("a change asked in the chat", () => {
  it("keeps the client's words on the round", async () => {
    const w = await adjustWorld();
    const turns = [{ say: "Make the phone number larger. Shall I?",
      request: "make the phone number larger", points: [{ target: "header",
        change: "make the phone number larger" }] },
    { say: "Passed on.", confirmed: true }];
    let n = 0;
    const chat = marketingAdjustChat({ ports: w.ports,
      agent: async () => turns[n++] as never });
    await chat.reply(w.client, w.job, WORDS, w.me);
    await chat.reply(w.client, w.job, "yes please", w.me);
    const got = await w.ports.store.list(w.client, "job-adjustment");
    expect(got.ok && got.records[0]?.record.said).toBe(WORDS);
  });
});

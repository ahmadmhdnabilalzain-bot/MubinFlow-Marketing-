// A client's screen recording sent in the chat is taken whole: a film is
// far larger than a logo (4wj), and the stills are cut from it later.
import { describe, expect, it } from "vitest";
import { CLIENT, chatRig } from "./intake-chat-kit";

const NINE_MB = 9 * 1024 * 1024;
const OPEN = { client: CLIENT, order: "o1", service: "website" as const,
  scenario: "upgrade" as const };

describe("an uploaded recording", () => {
  it("keeps a film over the document limit", async () => {
    const x = await chatRig([() => ({ say: "Got it." })]);
    expect((await x.chat.start(OPEN)).ok).toBe(true);
    const got = await x.chat.upload(`${CLIENT}/website`,
      [{ name: "screen.mp4", bytes: new Uint8Array(NINE_MB) }], "");
    expect(got.ok, JSON.stringify(got)).toBe(true);
    const kept = await x.r.ports.store.list(CLIENT, "intake-chat");
    expect(kept.ok && kept.records[0]!.record.uploads[0]!.ref)
      .toMatch(new RegExp(`^${CLIENT}/media/.+\\.mp4$`));
  });

  it("still refuses a document over the limit", async () => {
    const x = await chatRig([() => ({ say: "Got it." })]);
    expect((await x.chat.start(OPEN)).ok).toBe(true);
    const got = await x.chat.upload(`${CLIENT}/website`,
      [{ name: "brand.pdf", bytes: new Uint8Array(NINE_MB) }], "");
    expect(got.ok).toBe(false);
  });
});

// A file the client removed from their profile keeps its bytes: the closing
// read must not be shown them.
import { describe, expect, it } from "vitest";
import { marketingDossierDocument, marketingEmptyDossier }
  from "@payroll/contract";
import { BRAND_NONE, BRIEF, chatRig, CLIENT, GUARD, NEW_FLOOR, READBACK,
  YES } from "./intake-chat-kit";

const AT = "2026-12-07T09:00:00.000Z";
const WORDS = "Here is our shop. We will send the logoFiles later.";

/** The logo line's picture as the reviewer is handed it. */
async function shown(removedAt?: string) {
  const floor = NEW_FLOOR.map((f) => f.field === "logoFiles"
    ? { ...f, value: WORDS } : f);
  const d = marketingDossierDocument(marketingEmptyDossier(CLIENT), {
    id: "doc-1", name: "logo.png", kind: "file", ref: "evidence/logo.png",
    sha256: "0".repeat(64), at: AT, order: "o-1", service: "website",
    ...(removedAt ? { removedAt } : {}) });
  const h = await chatRig([() => ({ say: "Tell me." }),
    () => ({ say: `Noted. ${READBACK}`, brief: BRIEF,
      brandSource: BRAND_NONE, ...GUARD, floor, ready: true }),
    () => ({ say: "Which is it?", asksBack: "logoFiles" })] as never,
  [{ ...YES, proven: { logoFiles: "yes" } }],
  { profile: { read: async () => d, keep: async () => {},
    link: async () => {} } });
  h.r.ports.files.read = (async () => ({ ok: true,
    bytes: new Uint8Array([1, 2, 3]) })) as never;
  await h.chat.start({ client: CLIENT, order: "o-1", service: "website" });
  await h.chat.reply(CLIENT, WORDS);
  return h.reviews.flatMap((r) => r.lines ?? [])
    .find((l) => l.field === "logoFiles");
}

describe("the closing read and a removed file", () => {
  it("sees the picture of a file the client kept", async () => {
    expect((await shown())?.picture?.mediaType).toBe("image/png");
  });
  it("is given no picture of a file the client removed", async () => {
    const line = await shown(AT);
    expect(line?.file).toMatchObject({ name: "logo.png" });
    expect(line?.picture).toBeUndefined();
  });
});

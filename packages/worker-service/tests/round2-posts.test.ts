// An approved piece becomes a scheduled post and an action that waits
// for the client; nothing twice, and nothing that was not approved.
import { describe, expect, it } from "vitest";
import { MarketingAction, MarketingPost } from "@payroll/contract";
import { storeApprovedPosts } from "../src/approved-posts";

const HASH = "ab".repeat(32);
const doc = (artifact: string, key: string | undefined, body: object,
  status = "released") => ({ key, period: "2026-12", body,
  envelope: { artifact, version: 1, status } });
const ids = ["rim_202612_001", "rim_202612_002"];
const calendar = doc("content-calendar", undefined, {
  postSlots: ids.map((id) => ({ id, slot: "2026-12-28 19:30",
    platform: "instagram" })),
  postContent: ids.map((id) => ({ id, contentType: "reel" })),
  postMessage: ids.map((id) => ({ id, language: "both",
    hook: "New roast" })) });
const film = (key: string, status?: string) => doc("video-deliverable",
  key, { files: [{ fileHash: HASH }] }, status);
const copy = doc("copy-deliverable", "rim-202612-001", { assets: [
  { language: "en", body: [{ words: "Fresh today." }] },
  { language: "ar", body: [{ words: "طازج اليوم." }] }] });

function store(documents: object[]) {
  const all: Record<string, Map<string, any>> = {
    post: new Map(), action: new Map() };
  const rows = (xs: any[]) => ({ ok: true,
    records: xs.map((record) => ({ record, version: 1 })) });
  return { all, s: {
    list: async (_c: string, col: string) => col === "document"
      ? rows(documents) : rows([{ result: `acme/media/${
        HASH.slice(0, 24)}.mp4` }]),
    get: async (_c: string, col: string, id: string) =>
      all[col]!.has(id) ? { ok: true, record: all[col]!.get(id) }
        : { ok: false },
    create: async (_c: string, col: string, r: any) => {
      if (all[col]!.has(r.id)) return { ok: false, code: "exists" };
      all[col]!.set(r.id, r);
      return { ok: true };
    } } as never };
}
const AT = "2026-12-21T06:00:00.000Z";

describe("an approved piece", () => {
  it("becomes a post at its slot, held for the client", async () => {
    const x = store([calendar, copy, film("rim-202612-001")]);
    const got = await storeApprovedPosts(x.s, "acme", AT);
    expect(got).toMatchObject([{ piece: "rim-202612-001",
      state: "stored" }]);
    const post = MarketingPost.parse([...x.all["post"]!.values()][0]);
    expect(post).toMatchObject({ platform: "instagram",
      kind: "short-video", dueAt: "2026-12-28T15:30:00.000Z",
      words: "Fresh today.\n\nطازج اليوم." });
    const action = MarketingAction.parse(
      [...x.all["action"]!.values()][0]);
    expect(action).toMatchObject({ state: "held", carriesArabic: true,
      allowedBy: { by: "awaiting", person: "client" } });
    expect(await storeApprovedPosts(x.s, "acme", AT)).toEqual([]);
    expect(x.all["post"]!.size).toBe(1);
  });
  it("not yet released becomes nothing", async () => {
    const x = store([calendar, film("rim-202612-002", "signed-off")]);
    expect(await storeApprovedPosts(x.s, "acme", AT)).toEqual([]);
  });
  it("with no kept file is named, not posted", async () => {
    const x = store([calendar, doc("design-deliverable",
      "rim-202612-002", { assets: { files: [{ fileName: "a.jpg" }] } })]);
    expect(await storeApprovedPosts(x.s, "acme", AT)).toEqual([
      { piece: "rim-202612-002", state: "left",
        why: "no rendered file is kept" }]);
  });
  it("whose slot has passed takes the next day at that hour",
    async () => {
      const x = store([calendar, film("rim-202612-001")]);
      await storeApprovedPosts(x.s, "acme", "2026-12-30T16:00:00.000Z");
      expect([...x.all["post"]!.values()][0].dueAt)
        .toBe("2026-12-31T15:30:00.000Z");
    });
  it("whose slot is long past is named, not scheduled", async () => {
    const x = store([calendar, film("rim-202612-001")]);
    const got = await storeApprovedPosts(x.s, "acme",
      "2027-01-20T06:00:00.000Z");
    expect(got).toMatchObject([{ state: "left",
      why: "its slot is long past" }]);
    expect(x.all["post"]!.size).toBe(0);
  });
});

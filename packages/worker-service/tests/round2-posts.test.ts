// An approved piece becomes a scheduled post and an action that waits
// for the client; nothing twice, and nothing that was not approved.
import { describe, expect, it } from "vitest";
import { MarketingAction, MarketingPost } from "@payroll/contract";
import { storeApprovedPosts } from "../src/approved-posts";
import { AT, store } from "./posts-kit";

const HASH = "ab".repeat(32);
const doc = (artifact: string, key: string | undefined, body: object,
  status = "released") => ({ key, period: "2026-12", body,
  jobNumber: "C-0001-J001",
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


describe("an approved piece", () => {
  it("becomes a post at its slot, held for the client", async () => {
    const x = store([calendar, copy,
      { ...film("rim-202612-001"), jobNumber: "C-0001-J001" }]);
    const got = await storeApprovedPosts(x.s, "acme", AT);
    expect(got).toMatchObject([{ piece: "rim-202612-001",
      state: "stored" }]);
    const post = MarketingPost.parse([...x.all["post"]!.values()][0]);
    // the job it was made in travels with it
    expect(post).toMatchObject({ platform: "instagram",
      jobNumber: "C-0001-J001",
      // a film names its frame-rate class, or no platform takes it
      kind: "short-video", rateClass: "film",
      dueAt: "2026-12-28T15:30:00.000Z",
      words: "Fresh today.\n\nطازج اليوم." });
    const action = MarketingAction.parse(
      [...x.all["action"]!.values()][0]);
    expect(action.jobNumber).toBe("C-0001-J001");
    expect(action).toMatchObject({ state: "held", carriesArabic: true,
      allowedBy: { by: "awaiting", person: "client" } });
    // the slot is written as its documents are filed: one spelling
    expect(action.item).toEqual({ type: "calendar-slot",
      id: "rim-202612-001" });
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

describe("a film that fails the export's own checks", () => {
  it("is no post, and is named at once", async () => {
    const x = store([calendar, film("rim-202612-001")]);
    const seen: unknown[] = [];
    const got = await storeApprovedPosts(x.s, "acme", AT,
      async (...a) => {
        seen.push(a.slice(2));
        return "the length is 0.7 s; the profile needs at least 3";
      });
    expect(got).toEqual([{ piece: "rim-202612-001", state: "left",
      why: "its film fails its check: the length is 0.7 s; the profile "
        + "needs at least 3" }]);
    expect(x.all["post"]!.size).toBe(0);
    expect(seen).toEqual([["instagram", "short-video"]]);
  });
});

describe("a pulled slot's approved piece", () => {
  it("is left, and becomes a post once set back", async () => {
    const said = (publishStatus: string) => doc("content-calendar",
      undefined, { ...calendar.body, postAssetsAndApprovals: ids.map((id) =>
        ({ id, publishStatus })) });
    const made = { ...film("rim-202612-001"), jobNumber: "C-0001-J001" };
    const x = store([said("pulled"), copy, made]);
    expect(await storeApprovedPosts(x.s, "acme", AT)).toMatchObject([
      { piece: "rim-202612-001", state: "left",
        why: "no released calendar slot" }]);
    expect([...x.all["post"]?.values() ?? []]).toEqual([]);
    const y = store([said("planned"), copy, made]);
    expect(await storeApprovedPosts(y.s, "acme", AT))
      .toMatchObject([{ state: "stored" }]);
  });
});

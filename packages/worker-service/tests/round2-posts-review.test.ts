// The lead's cases for the post step: words only once approved, a set
// whole or not at all, a new version before an answer, no cut words,
// and a piece left is filed for the account manager once.
import { describe, expect, it } from "vitest";
import { storeApprovedPosts } from "../src/approved-posts";
import { JOBS } from "../src/jobs-table";
import { runJobs } from "../src/jobs";
import { memoryRecords } from "../src/records";
import { SERVICE_DEFAULTS } from "../src/settings";
import {
  AT, calendar, copy, deck, doc, film, HASH, store,
} from "./posts-kit";

const KEY = "rim-202612-001";
const post = (x: ReturnType<typeof store>) =>
  [...x.all["post"]!.values()][0];
const actions = (x: ReturnType<typeof store>) =>
  [...x.all["action"]!.values()];
const why = async (x: ReturnType<typeof store>) =>
  (await storeApprovedPosts(x.s, "acme", AT))
    .map((r) => r.state === "left" ? r.why : r.state);

describe("a film released before its words", () => {
  for (const status of ["draft", "signed-off"]) {
    it(`waits while the copy is ${status}`, async () => {
      const x = store([calendar(), film(KEY), copy(KEY, "a", 1, status)]);
      expect(await why(x)).toEqual(["its words are not approved yet"]);
      expect(x.all["post"]!.size).toBe(0);
    });
  }
  it("waits when the copy is planned and not yet written", async () => {
    const x = store([calendar(), film(KEY)]);
    expect(await why(x)).toEqual(["its words are not approved yet"]);
  });
});

describe("a carousel", () => {
  const set = (files: object[]) => store([calendar("carousel"),
    copy(KEY, "Three loaves."), deck(KEY, files)]);
  const file = (name: string, hash: string) =>
    ({ fileName: name, mediaType: "image", fileHash: hash });
  const h = (c: string) => c.repeat(64);

  it("holds every picture in order, each size once", async () => {
    const x = set([file("c1_img_4x5_en_v1.jpg", h("a")),
      file("c2_img_4x5_en_v1.jpg", h("b")),
      file("c1_img_9x16_en_v1.jpg", h("c")),
      file("c2_img_9x16_en_v1.jpg", h("d"))]);
    expect(await why(x)).toEqual(["stored"]);
    expect(post(x).media).toEqual([`acme/media/${"a".repeat(24)}.jpg`,
      `acme/media/${"b".repeat(24)}.jpg`]);
  });
  it("is never posted in part", async () => {
    const x = set([file("c1_img_4x5_en_v1.jpg", h("a")),
      { fileName: "c2_img_4x5_en_v1.jpg", mediaType: "image" }]);
    expect(await why(x)).toEqual(["a picture of the set has no kept file"]);
    expect(x.all["post"]!.size).toBe(0);
  });
});

describe("a newer released version", () => {
  const first = () => store([calendar(), film(KEY), copy(KEY, "Old.")]);

  it("before an answer, moves the post and the action's hash",
    async () => {
      const x = first();
      await why(x);
      const was = actions(x)[0].payload.hash;
      x.docs.push(copy(KEY, "New.", 2));
      expect(await why(x)).toEqual(["updated"]);
      expect(post(x).words).toBe("New.");
      expect(actions(x)).toHaveLength(1);
      expect(actions(x)[0].payload.hash).not.toBe(was);
      expect(actions(x)[0].state).toBe("held");
    });
  it("after a release, changes nothing and is reported", async () => {
    const x = first();
    await why(x);
    Object.assign(actions(x)[0], { state: "stored",
      allowedBy: { by: "person", release: "r1" } });
    x.docs.push(copy(KEY, "New.", 2));
    expect(await why(x)).toEqual([
      "a newer version is released after the answer"]);
    expect(post(x).words).toBe("Old.");
  });
  it("after the client sent it back, is held anew", async () => {
    const x = first();
    await why(x);
    Object.assign(actions(x)[0], { state: "cancelled" });
    Object.assign(post(x), { state: "changes-requested" });
    x.docs.push(copy(KEY, "New.", 2));
    expect(await why(x)).toEqual(["stored"]);
    expect(actions(x).map((a) => a.state).sort())
      .toEqual(["cancelled", "held"]);
    expect(post(x)).toMatchObject({ words: "New.", state: "ready" });
  });
});

describe("words longer than the platform takes", () => {
  for (const [platform, n] of [["x", 281], ["instagram", 2201]] as const) {
    it(`are never cut on ${platform}: the piece is left`, async () => {
      const x = store([calendar("reel", platform), film(KEY),
        copy(KEY, "a".repeat(n))]);
      expect((await why(x))[0]).toMatch(/longer than the platform takes/);
      expect(x.all["post"]!.size).toBe(0);
    });
  }
});

describe("a piece that is left", () => {
  it("is filed for the account manager once", async () => {
    const x = store([calendar(), film(KEY)]);
    const records = memoryRecords();
    const e = { records, settings: SERVICE_DEFAULTS, owner: "t",
      ports: { platforms: async () => [], posts: async () => [] },
      host: { run: {}, ports: { store: { ...x.s as object,
        get: async () => ({ ok: false }),
        acquireRunLease: async () => ({ ok: false }) },
      notify: { put: async () => ({ ok: true }) } } } } as never;
    expect(JOBS.length).toBeGreaterThan(0);
    await runJobs(e, "acme", AT);
    await runJobs(e, "acme", AT);
    const filed = await records.list<{ seat: string; reasons: string[] }>(
      "senior-queue");
    expect(filed.map((f) => [f.value.seat, f.value.reasons])).toEqual([
      ["account-manager", ["its words are not approved yet"]]]);
  });
});
void doc; void HASH;

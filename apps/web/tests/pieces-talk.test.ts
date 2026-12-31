// Website documents and the ads preview under an open talk: another
// job's or another piece's talk holds nothing; approved work stays.
import { describe, expect, it } from "vitest";
import { fileFaults, heldDocs } from "../src/server/client-docs";
import { adsShown, websiteDocsShut } from "../src/server/talk-shut";

/** A store of one website order, its job, another job and one talk. */
function store(talk: object) {
  const rows: Record<string, object[]> = {
    consult: [{ id: "t-1", state: "open", turns: [], ...talk }],
    "signup-order": [{ id: "o-web", service: "website" }],
    job: [{ number: "J-web", order: "o-web" },
      { number: "J-cal", order: "o-social" }] };
  return { list: async (_c: string, kind: string,
    keep?: (r: never) => boolean) => ({ ok: true, records:
    (rows[kind] ?? []).filter((r) => !keep || keep(r as never))
      .map((record) => ({ record, version: 1 })) }) } as never;
}
const DOCS = ["website-brief", "website-copy"];
const shut = async (talk: object) =>
  [...await websiteDocsShut(store(talk), "c1", DOCS)];
const about = (artifact: string) => ({ ref: { artifact, version: 1 } });

describe("website documents", () => {
  it("another job's talk holds none", async () => {
    expect(await shut({ jobNumber: "J-cal",
      ...about("content-calendar") })).toEqual([]);
    expect(await shut({ jobNumber: "J-cal" })).toEqual([]);
  });
  it("another piece of the order holds none, its own one", async () => {
    expect(await shut({ jobNumber: "J-web", ...about("website-build") }))
      .toEqual([]);
    expect(await shut({ jobNumber: "J-web", ...about("website-copy") }))
      .toEqual(["website-copy"]);
  });
  it("the whole job or no order holds all", async () => {
    expect(await shut({ jobNumber: "J-web" })).toEqual(DOCS);
    expect(await shut({})).toEqual(DOCS);
  });
});

describe("the ads preview", () => {
  const view = { moneyAsked: true, creatives: [
    { id: "a", status: "approved" }, { id: "b", status: "shown" }] };
  it("the ads preview keeps what was approved", async () => {
    const got = await adsShown(store({ order: "o-web" }), "c1", "o-web",
      view);
    expect(got).toMatchObject({ held: true, view: { moneyAsked: false,
      creatives: [{ id: "a" }] } });
    expect((await adsShown(store({ order: "o-social" }), "c1", "o-web",
      view)).held).toBe(false);
  });
});

describe("a held document", () => {
  const copy = "website-copy" as const;
  const page = (english: string) => [{ path: "/", heading: "Home",
    english, arabic: "" }];
  it("keeps the signed copy readable, shows no other words", () => {
    const signed = heldDocs([{ artifact: copy, state: "waiting",
      pages: page("new"), approved: { version: 1, pages: page("old") } }],
    new Set([copy]));
    expect(signed).toEqual([{ artifact: copy, state: "approved",
      newer: true, pages: page("old") }]);
    const none = heldDocs([{ artifact: copy, state: "waiting",
      pages: page("draft") }], new Set([copy]));
    expect(none).toEqual([{ artifact: copy, state: "preparing",
      checking: true }]);
  });
});

describe("a signed copy that cannot be read", () => {
  it("files one row for that document alone", async () => {
    const rows = new Map<string, unknown>();
    const records = { get: async (_c: string, k: string) => rows.get(k),
      put: async (_c: string, k: string, v: unknown) => {
        rows.set(k, v); } } as never;
    const docs = [{ artifact: "website-copy" as const,
      state: "waiting" as const, approvedFault: true as const }];
    await fileFaults("c1", docs, records);
    await fileFaults("c1", docs, records);
    expect([...rows.keys()]).toEqual(["c1/approved-copy/website-copy"]);
  });
});

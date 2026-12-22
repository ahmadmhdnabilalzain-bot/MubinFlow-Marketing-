// The client's logo recorded as it is uploaded, and icons recorded as
// derived from their parent: each planted fault refuses by name.
import { describe, expect, it } from "vitest";
import {
  marketingAssetLines, marketingRecordAsset, marketingRecordUpload,
} from "../../src/marketing";
import { sha256Of } from "../../src/marketing/services/asset-derived";
import { C, RIGHTS, world } from "./zip-kit";

const LOGO = Buffer.from("<svg/>");
const ICON = Buffer.from("icon-bytes");
const at = "2026-12-16T09:00:00.000Z";
const SITE = [{ path: "assets/logo.svg", bytes: LOGO },
  { path: "icon-192.png", bytes: ICON }];

async function filed() {
  const w = await world();
  const rec = (r: object) => marketingRecordAsset(w.store,
    { client: C, jobNumber: w.job, at, ...r } as never);
  await marketingRecordUpload(w.store, { client: C, jobNumber: w.job,
    name: "logo.svg", bytes: LOGO, at });
  const logo = () => rec({ path: "assets/logo.svg",
    origin: "client-supplied", upload: "uploads/logo.svg", by: C,
    sha256: sha256Of(LOGO) });
  const icon = (over: object = {}) => rec({ path: "icon-192.png",
    origin: "derived", parent: "assets/logo.svg", step: "site-icons",
    parentSha256: sha256Of(LOGO), sha256: sha256Of(ICON), ...over });
  const lines = (files = SITE) => marketingAssetLines(w.store, C, w.job,
    files, RIGHTS);
  return { w, rec, logo, icon, lines };
}

describe("uploads and derived files", () => {
  it("an agency capture says from where, when and who allowed it",
    async () => {
      const k = await filed();
      const shot = { path: "icon-192.png", origin: "agency-capture",
        sha256: sha256Of(ICON), source: "a local run of the app",
        capturedOn: "2026-12-21" };
      expect(JSON.stringify(await k.rec(shot)))
        .toContain("who allowed it");
      expect((await k.rec({ ...shot, allowedBy: "LEDGER 4pm" })).ok)
        .toBe(true);
      const got = await k.lines([SITE[1]!]);
      expect(got.lines[0]!.licence).toBe("Screen capture by the agency "
        + "from a local run of the app on 2026-12-21; allowed by "
        + "LEDGER 4pm");
    });

  it("a monogram our code drew needs no parent", async () => {
    const k = await filed();
    expect((await k.rec({ path: "icon-192.png", origin: "code-made",
      step: "site-icons", sha256: sha256Of(ICON) })).ok).toBe(true);
    const got = await k.lines([SITE[1]!]);
    expect(got.problems).toEqual([]);
    expect(got.lines[0]!.licence).toContain("Drawn by our code");
  });

  it("an icon takes the rights of the client's logo", async () => {
    const k = await filed();
    expect((await k.logo()).ok).toBe(true);
    expect((await k.icon()).ok).toBe(true);
    const got = await k.lines();
    expect(got.problems).toEqual([]);
    expect(got.lines[1]).toMatchObject({ path: "icon-192.png",
      licence: expect.stringContaining(
        "Made by us from assets/logo.svg (site-icons)") });
  });

  it("planted: a copy that is not the uploaded bytes", async () => {
    const k = await filed();
    const r = await k.rec({ path: "assets/logo.svg",
      origin: "client-supplied", upload: "uploads/logo.svg", by: C,
      sha256: sha256Of(ICON) });
    expect(JSON.stringify(r)).toContain("no-upload");
  });

  it("planted: a parent with no record", async () => {
    const k = await filed();
    expect(JSON.stringify(await k.icon()))
      .toContain("assets/logo.svg has no asset record");
  });

  it("planted: a parent other than the one recorded", async () => {
    const k = await filed();
    await k.logo();
    expect(JSON.stringify(await k.icon({ parentSha256: sha256Of(ICON) })))
      .toContain("changed since it was made from it");
  });

  it("planted: the file or its parent changed before shipping",
    async () => {
      const k = await filed();
      await k.logo();
      await k.icon();
      const got = await k.lines(SITE.map((f) => ({ path: f.path,
        bytes: Buffer.from("other") })));
      expect(got.problems).toEqual([
        "assets/logo.svg: changed since its asset record was made",
        "icon-192.png: changed since its asset record was made"]);
    });
});

describe("a site rebuilt with changed files of the same names", () => {
  it("records the new bytes and ships them; the old record stands",
    async () => {
      const k = await filed();
      const NEW = Buffer.from("icon-bytes-rebuilt");
      const made = (b: Buffer) => k.rec({ path: "icon-192.png",
        origin: "code-made", step: "site-icons", sha256: sha256Of(b) });
      expect((await made(ICON)).ok).toBe(true);
      expect((await made(NEW)).ok).toBe(true);
      for (const bytes of [NEW, ICON]) {
        const got = await k.lines([{ path: "icon-192.png", bytes }]);
        expect(got.problems).toEqual([]);
      }
      const other = await k.lines([{ path: "icon-192.png",
        bytes: Buffer.from("never recorded") }]);
      expect(other.problems).toEqual(
        ["icon-192.png: changed since its asset record was made"]);
    });

  it("a derived file follows the parent's new bytes", async () => {
    const k = await filed();
    const NEW = Buffer.from("<svg id='2'/>");
    const parent = (b: Buffer) => k.rec({ path: "assets/mark.svg",
      origin: "code-made", step: "monogram", sha256: sha256Of(b) });
    await parent(LOGO);
    await parent(NEW);
    expect((await k.icon({ parent: "assets/mark.svg",
      parentSha256: sha256Of(NEW) })).ok).toBe(true);
    const got = await k.lines([{ path: "assets/mark.svg", bytes: NEW },
      { path: "icon-192.png", bytes: ICON }]);
    expect(got.problems).toEqual([]);
  });
});

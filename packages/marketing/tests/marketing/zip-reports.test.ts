// Rival rows WU-6: every website zip carries the licence note, the
// site's scan report and the audit, smart-answer visibility and schema
// report; a delivery without any of them is refused. The licence lines are read
// from the assets' records (made, client-supplied, our font), never
// given: an asset with no record, or a record with no line, is refused.
import { describe, expect, it } from "vitest";
import {
  marketingAssetLines, marketingBuildZip, marketingDeliverZip,
  marketingFontTextsMissing, marketingLicenceMissing, marketingRecordAsset,
  marketingRecordHosting,
  MARKETING_REPORT_PATHS,
} from "../../src/marketing";
import {
  agent, C, client, ready, readZip, recordSite, reportsFor, RIGHTS, SITE,
  world, type W, PACK, readSite,
} from "./zip-kit";

type Rep = ReturnType<typeof reportsFor> | undefined;
const send = async (reports: Rep, o: { assets?: boolean;
  rights?: typeof RIGHTS; files?: typeof SITE; before?: (w: W) =>
  Promise<unknown> } = {}) => {
  const w = await world();
  await ready(w, undefined, o.assets ?? true);
  await o.before?.(w);
  await marketingRecordHosting(w.env, { client: C, jobNumber: w.job,
    host: "none-yet",
    domain: "demo-bakery.ae",
    registrar: "not yet chosen", dnsHolder: "unknown",
    at: w.now(), by: client });
  const kept = new Map<string, Buffer>();
  const d = await marketingDeliverZip(w.env, agent, { client: C,
    job: w.job, version: 1, name: "Rimal Cafe", files: o.files ?? SITE,
    reports: reports as never, pack: PACK, rights: o.rights ?? RIGHTS,
    pageRate: async () => [],
    keep: (n, b) => { kept.set(n, b); return `d/${n}`; } });
  return { d, kept, w };
};
const why = (d: Awaited<ReturnType<typeof send>>["d"]) =>
  d.ok ? "" : `${d.code}: ${d.message}`;

describe("WU-6: the reports in every website zip", () => {
  it("a delivered zip holds the licence note, the scan report and "
    + "the audit report, and the README lists them", async () => {
    const { d, kept, w } = await send(reportsFor());
    expect(why(d)).toBe("");
    const zip = readZip(kept.get(`${w.job}-v1.zip`) as Buffer);
    for (const p of MARKETING_REPORT_PATHS) expect(zip.has(p)).toBe(true);
    const note = zip.get("reports/LICENCE.txt") as string;
    expect(note).toContain("assets/logo.svg");
    expect(note).toContain("Made with nano_banana_3 through fal.ai");
    expect(note).toContain("https://fal.ai/terms");
    const readme = zip.get("README.txt") as string;
    expect(readme).toContain("reports/scan-report.md");
  });
  it("planted: a missing scan report fails the delivery", async () => {
    const { d } = await send({ ...reportsFor(), scan: "" });
    expect(d.ok).toBe(false);
    if (!d.ok) {
      expect(d.code).toBe("reports-missing");
      expect(d.message).toContain("scan report");
    }
  });
  it("planted: a missing audit report fails the delivery", async () => {
    const { d } = await send({ ...reportsFor(), audit: "  " });
    expect(why(d)).toContain("audit, smart-answer visibility");
  });
  it("planted: no reports at all fails the delivery", async () => {
    const { d } = await send(undefined);
    expect(d.ok).toBe(false);
  });
  it("an empty licence or holder counts as no line", () => {
    const l = [{ path: "assets/logo.svg", licence: " ", holder: "x" }];
    expect(marketingLicenceMissing(SITE, l)).toEqual(["assets/logo.svg"]);
  });
  it("a site with a reports folder of its own is refused", () => {
    expect(() => marketingBuildZip("X", [...SITE, { path: "reports/a.md",
      bytes: Buffer.from("x") }], PACK)).toThrow(/reports/);
  });
});

describe("WU-6: licence lines come from asset records", () => {
  it("planted: an unrecorded asset refuses the delivery, naming it",
    async () => {
      const { d } = await send(reportsFor(), { assets: false });
      expect(d.ok).toBe(false);
      expect(why(d)).toContain("asset-unrecorded");
      expect(why(d)).toContain("assets/logo.svg: no asset record");
    });
  it("planted: a record with no line refuses the delivery", async () => {
    const odd = { ...RIGHTS, config: { ...RIGHTS.config, routes: {} } };
    const { d } = await send(reportsFor(), { rights: odd });
    expect(why(d)).toContain("route fal has no terms page");
  });
  it("planted: a made record with no model or loop is not written",
    async () => {
      const w = await world();
      const r = await marketingRecordAsset(w.store, { client: C,
        jobNumber: w.job, path: "assets/x.png", origin: "made",
        route: "fal", at: w.now() });
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.message).toContain("names its model");
    });
  it("a client's own file needs an upload this client gave", async () => {
    const w = await world();
    const rec = { client: C, jobNumber: w.job, path: "assets/logo.svg",
      origin: "client-supplied" as const, upload: "uploads/logo.svg",
      by: "owner", at: w.now() };
    const no = await marketingRecordAsset(w.store, rec);
    expect(no.ok ? "" : no.code).toBe("no-upload");
    await w.store.create(C, "intake", { client: C, files: [
      { purpose: "logo", ref: "uploads/logo.svg" }], socialLinks: [],
    notesData: "", submittedAt: w.now() } as never);
    expect((await marketingRecordAsset(w.store, rec)).ok).toBe(true);
    const got = await marketingAssetLines(w.store, C, w.job, SITE, RIGHTS);
    expect(got.problems).toEqual([]);
    expect(got.lines[0]?.licence).toContain("Supplied by the client");
    expect(got.lines[0]?.holder).toContain("placed by owner");
  });
  it("one of our fonts reads its licence and copyright from its file",
    async () => {
      const w = await world();
      const files = [{ path: "assets/fonts/Inter-Regular.woff2",
        bytes: Buffer.from("f") }];
      await marketingRecordAsset(w.store, { client: C, jobNumber: w.job,
        path: files[0]!.path, origin: "our-font", font: "Inter",
        at: w.now() });
      const got = await marketingAssetLines(w.store, C, w.job, files,
        RIGHTS);
      expect(got.problems).toEqual([]);
      expect(got.lines[0]?.licence).toMatch(/SIL Open Font Licence/);
      expect(got.lines[0]?.holder).toMatch(/^Copyright/);
    });
  it("planted: a font with no licence file is named", async () => {
    const w = await world();
    const files = [{ path: "assets/a.woff2", bytes: Buffer.from("f") }];
    await marketingRecordAsset(w.store, { client: C, jobNumber: w.job,
      path: "assets/a.woff2", origin: "our-font", font: "Nope",
      at: w.now() });
    const got = await marketingAssetLines(w.store, C, w.job, files,
      RIGHTS);
    expect(got.problems).toEqual(["assets/a.woff2: font Nope has no "
      + "licence file"]);
  });
  it("a record of another job does not cover this job's asset",
    async () => {
      const w = await world();
      await recordSite(w, "C-0042-J999");
      const got = await marketingAssetLines(w.store, C, w.job, SITE,
        RIGHTS);
      expect(got.problems).toEqual(["assets/logo.svg: no asset record"]);
    });
});

describe("WU-6: the OFL text travels with our fonts", () => {
  const FONT_SITE = [...SITE.filter((f) => f.path !== "assets/logo.svg"),
    { path: "assets/fonts/Inter-Regular.woff2", bytes: Buffer.from("f") },
    { path: "assets/fonts/Inter-Bold.woff2", bytes: Buffer.from("g") }];
  const fonts = (w: W) => Promise.all(FONT_SITE.filter((f) =>
    f.path.endsWith(".woff2")).map((f) => marketingRecordAsset(w.store, {
    client: C, jobNumber: w.job, path: f.path, origin: "our-font",
    font: "Inter", at: w.now() })));
  it("the zip holds the licence text beside the fonts, once for a "
    + "folder, and it is the licence file of the repository", async () => {
    const { d, kept, w } = await send(reportsFor(), { assets: false,
      files: FONT_SITE, before: fonts });
    expect(why(d)).toBe("");
    const zip = readZip(kept.get(`${w.job}-v1.zip`) as Buffer);
    const site = readSite(kept.get(`${w.job}-v1.zip`) as Buffer);
    const names = [...site.keys()].filter((k) => k.endsWith("-OFL.txt"));
    expect(names).toEqual(["assets/fonts/Inter-OFL.txt"]);
    expect(site.get(names[0] as string)).toBe(RIGHTS.fontText("Inter"));
    expect(zip.get("reports/LICENCE.txt")).toContain("SIL Open Font");
  });
  it("planted: a font whose licence text is missing refuses the "
    + "delivery", async () => {
    const no = { ...RIGHTS, fontText: () => null };
    const { d } = await send(reportsFor(), { assets: false,
      files: FONT_SITE, before: fonts, rights: no });
    expect(why(d)).toContain("asset-unrecorded");
    expect(why(d)).toContain("font Inter has no licence file");
  });
  it("planted: a zip with a font and no text beside it is refused",
    () => {
      expect(marketingFontTextsMissing(["assets/fonts/a.woff2",
        "assets/b/Inter-OFL.txt"], ["assets/fonts/a.woff2"]))
        .toEqual(["assets/fonts/a.woff2"]);
      expect(marketingFontTextsMissing(["assets/fonts/a.woff2",
        "assets/fonts/Inter-OFL.txt"], ["assets/fonts/a.woff2"]))
        .toEqual([]);
    });
});

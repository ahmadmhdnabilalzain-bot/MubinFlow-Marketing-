// LEDGER 4ne: nothing a client sees shows our own details. Every guide
// string and every rendered page is free of the terms in
// org/guide-private.json; every screen we captured has a mask entry and
// reaches a guide only as a masked picture the manifest vouches for.
import { createHash } from "node:crypto";
import {
  cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { marketingSetupGuide, MARKETING_GUIDES } from "../src/guide";
import { maskedManifest, maskedPictures } from "../src/guide-pictures";
import { LANGS, type GuideRecord } from "../src/guide-types";
import { passingRecords } from "./arabic-kit";

const root = new URL("../../../", import.meta.url);
const screens = new URL("../screens/", import.meta.url);
const masked = new URL("masked/", screens);
const terms = (JSON.parse(readFileSync(new URL("org/guide-private.json",
  root), "utf8")) as { terms: string[] }).terms.map((t) => t.toLowerCase());
const spec = JSON.parse(readFileSync(new URL("masks.json", screens),
  "utf8")) as { screens: Record<string, unknown> };
const man = maskedManifest();
const sha = (b: Buffer | string) => createHash("sha256").update(b)
  .digest("hex").slice(0, 24);
const leaks = (t: string) => terms.filter((x) => t.toLowerCase()
  .includes(x));
const RECS: GuideRecord[] = [
  { type: "A", name: "@", value: "192.0.2.10", ttl: 14400 },
  { type: "CNAME", name: "www", value: "site.example.net", ttl: 14400 }];
const arabicRecords = await passingRecords();

describe("our details are not in a guide", () => {
  it("the list holds the domains and the two names", () => {
    for (const t of ["mubinflow.ae", "quotesdone.com", "quotesdone.ae",
      "mubinflow.pages.dev", "quotesdone", "mubinflow"]) {
      expect(terms).toContain(t);
    }
  });
  it("no string of any guide holds one", () => {
    const all = JSON.stringify(MARKETING_GUIDES);
    expect(leaks(all)).toEqual([]);
  });
  it.each(MARKETING_GUIDES.map((g) => g.id))("%s: no rendered page "
    + "holds one", (id) => {
    for (const lang of LANGS) {
      const r = marketingSetupGuide(id, "client-site.ae", RECS, lang,
        { arabicRecords, pictures: maskedPictures() });
      expect(r.ok && leaks(r.html)).toEqual([]);
    }
  });
  it("a planted term is found", () => {
    expect(leaks("Open the DNS page of QuotesDone.com")).toEqual([
      "quotesdone.com", "quotesdone"]);
  });
});

describe("every captured screen is masked", () => {
  const notes = readFileSync(new URL("NOTES.md", screens), "utf8");
  const captured = [...notes.matchAll(/^\| (\S+) \| captured \|/gm)]
    .map((m) => m[1] as string);
  it("has captured screens to check", () => {
    expect(captured.length).toBeGreaterThanOrEqual(12);
  });
  it.each(captured)("%s has a mask entry and a masked file", (id) => {
    expect(Object.keys(spec.screens)).toContain(id);
    expect(man[id]).toBeDefined();
    expect(existsSync(new URL(`${id}.png`, masked))).toBe(true);
  });
  it("the masks and the manifest list the same screens", () => {
    expect(Object.keys(man).sort()).toEqual(Object.keys(spec.screens).sort());
  });
  it("the mask tool ran after the last change of the masks", () => {
    for (const [id, s] of Object.entries(spec.screens)) {
      expect(man[id]?.spec, id).toBe(sha(JSON.stringify(s)));
    }
  });
  it("every masked file is the one in the manifest, and no other "
    + "picture is kept", () => {
    const listed = Object.values(man).flatMap((m) => Object.entries(m.files));
    for (const [name, h] of listed) {
      expect(sha(readFileSync(new URL(name, masked))), name).toBe(h);
    }
    const onDisk = readdirSync(masked).filter((f) => f.endsWith(".png"));
    expect(onDisk.sort()).toEqual(listed.map(([n]) => n).sort());
    // The originals stay in screens/ (lead's change); only masked/ may
    // reach a guide, and each original has a masked copy.
    const originals = readdirSync(screens).filter((f) => /\.png$/.test(f));
    for (const f of originals) {
      expect(man[f.replace(/\.png$/, "")], f).toBeDefined();
    }
  });
});

describe("a guide uses only masked files", () => {
  it("every picture in a rendered guide is a masked file", () => {
    const known = new Set(Object.values(man).flatMap((m) =>
      Object.values(m.files)));
    for (const g of MARKETING_GUIDES) {
      const r = marketingSetupGuide(g.id, "client-site.ae", RECS, "en",
        { pictures: maskedPictures() });
      const uris = [...(r.ok ? r.html : "").matchAll(
        /src="data:image\/png;base64,([^"]+)"/g)];
      for (const u of uris) {
        expect(known.has(sha(Buffer.from(u[1] as string, "base64")))).toBe(
          true);
      }
    }
  });
  it("a file that is not the manifest's is refused", () => {
    const dir = mkdtempSync(join(tmpdir(), "masked-"));
    cpSync(masked, dir, { recursive: true });
    const url = new URL(`file://${dir}/`);
    const first = Object.keys(man)[0] as string;
    expect(maskedPictures(url)(first)).toMatch(/^data:image\/png/);
    const other = Object.keys(man)[1] as string;
    writeFileSync(join(dir, `${first}.png`),
      readFileSync(new URL(`${other}.png`, masked)));
    expect(() => maskedPictures(url)(first)).toThrow(/not a masked screen/);
    writeFileSync(join(dir, "extra.screen.png"), "x");
    expect(() => maskedPictures(url)("extra.screen")).toThrow(/not a masked/);
  });
});

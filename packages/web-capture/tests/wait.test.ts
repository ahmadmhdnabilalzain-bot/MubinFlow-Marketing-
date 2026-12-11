import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { capture, type Manifest } from "../src";
import { site, type Site } from "./kit";

let s: Site;
const dir = () => mkdtempSync(join(tmpdir(), "wc-wait-"));
const get = async (path: string, lang?: "ar" | "en"): Promise<Manifest> => {
  const r = await capture(`${s.url}${path}`, { out: dir(),
    allowLocal: true, phoneOnly: true, ...(lang ? { lang } : {}) });
  if (!r.ok) throw new Error(r.why);
  return r.manifest;
};

beforeAll(async () => { s = await site(); }, 60000);
afterAll(async () => { await s.close(); });

describe("waiting for real content", () => {
  it("waits for a late page instead of a fixed delay", async () => {
    const m = await get("/late");
    const v = m.views[0]!;
    expect(v.loaderOnly).toBe(false);
    expect(v.ready).toBe(true);
    expect(JSON.stringify(m.views[0]!.sections)).toContain("Late page");
  }, 60000);
  it("says so when a page is only a loader", async () => {
    const m = await get("/loader");
    expect(m.views[0]!.loaderOnly).toBe(true);
    expect(m.notes.join(" ")).toContain("only a loader");
  }, 60000);
  it("takes a page that scrolls one inner box whole", async () => {
    const m = await get("/inner");
    expect(m.views[0]!.pageHeightPx).toBeGreaterThan(2500);
  }, 60000);
});

describe("--lang", () => {
  it("follows the page's own hreflang link to Arabic", async () => {
    const m = await get("/en", "ar");
    expect(m.finalUrl.endsWith("/ar")).toBe(true);
    expect(m.notes.join(" ")).toContain("followed the page's own ar link");
  }, 60000);
  it("stays put when the page is already in that language", async () => {
    const m = await get("/ar", "ar");
    expect(m.finalUrl.endsWith("/ar")).toBe(true);
    expect(m.notes.join(" ")).toContain("already in ar");
  }, 60000);
  it("sends no form and no post to change language", async () => {
    await get("/en", "ar");
    expect(s.seen.filter((x) => !x.startsWith("GET"))).toEqual([]);
  }, 60000);
});

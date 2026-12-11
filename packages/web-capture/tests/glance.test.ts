import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { glance, type Glance } from "../src";
import { site, type Site } from "./kit";

let s: Site;
const dir = () => mkdtempSync(join(tmpdir(), "wc-glance-"));
const look = async (path: string) => {
  const r = await glance(`${s.url}${path}`, { out: dir(),
    allowLocal: true });
  if (!r.ok) throw new Error(r.why);
  return r.glance;
};
let g: Glance;
/** The browser asks for its tab icon itself; that is not a page. */
const pages = () => s.seen.filter((x) => !x.includes("favicon"));

beforeAll(async () => {
  s = await site();
  s.seen.length = 0;
  g = await look("/secret/profile");
}, 120000);
afterAll(async () => { await s.close(); });

describe("one look", () => {
  it("loads the page once, even where robots turns readers away", () => {
    expect(pages()).toEqual(["GET /secret/profile"]);
  });
  it("gives the visible text and one picture, as one look", () => {
    expect(g.text).toContain("12.4K followers");
    expect(g.lang).toBe("ar");
    expect(g.title).toMatch(/Sand Cafe/);
    expect(g.note).toMatch(/one look, not insights/);
    const png = readFileSync(join(g.out, g.picture));
    expect(png.readUInt32BE(16)).toBe(1440);
    expect(png.readUInt32BE(20)).toBe(900);
    expect(g.signInWall).toBe(false);
  });
  it("closes a prompt by its close button only, never joins", () => {
    expect(g.closed).toBe("Close");
    expect(g.title).not.toBe("JOINED");
    expect(g.text).not.toContain("Sign up to see more");
  });
  it("follows no link, scrolls no further, keeps one picture", () => {
    expect(s.seen.filter((x) => x.includes("post-1"))).toEqual([]);
    expect(g.files).toEqual(["glance.png"]);
    expect(existsSync(join(g.out, "glance.png"))).toBe(true);
  });
});

describe("a wall", () => {
  it("is reported with what was visible, not worked around", async () => {
    s.seen.length = 0;
    const w = await look("/secret/walled");
    expect(w.signInWall).toBe(true);
    expect(w.wallWhy).toMatch(/sign-in/);
    expect(w.text).toContain("Sand Cafe");
    expect(pages()).toEqual(["GET /secret/walled"]);
  });
});

describe("limits", () => {
  it("refuses a private address", async () => {
    const r = await glance("http://127.0.0.1:9/x", { out: dir() });
    expect(r.ok).toBe(false);
  });
  it("asks for no more than a request a second to one host", async () => {
    const waits: string[] = [];
    await glance(`${s.url}/secret/profile`, { out: dir(),
      allowLocal: true, gate: { wait: async (h) => { waits.push(h); } } });
    expect(waits).toEqual(["127.0.0.1"]);
  });
});

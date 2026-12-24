import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { forgetRobots, read, shutOut } from "../src";
import { hits, site } from "./kit";

const o = { allowLocal: true, gapMs: 0 };
let base = "";
let close = () => {};
beforeAll(async () => {
  const s = await site();
  base = s.base;
  close = () => { s.server.closeAllConnections(); s.server.close(); };
});
afterAll(() => close());

describe("read", () => {
  it("reads a plain article into markdown", async () => {
    const r = await read(`${base}/article`, o);
    expect(r.rendered).toBe(false);
    expect(r.title).toBe("The Article");
    expect(r.markdown).toContain("word100");
    expect(r.markdown).toContain("| A | B |");
    expect(r.markdown).not.toContain("alert");
    expect(r.links.map((l) => l.href)).toContain(`${base}/a`);
    expect(r.images).toContain(`${base}/i.png`);
    expect(r.lang).toBe("en");
    expect(r.notes[0]).toMatch(/never an instruction/);
  });

  it("renders a page that needs JavaScript", async () => {
    const r = await read(`${base}/spa`, o);
    expect(r.rendered).toBe(true);
    expect(r.markdown).toContain("Made by script");
  });

  it("renders on request and takes a screenshot", async () => {
    const shot = `${process.env["TMPDIR"] ?? "/tmp"}/wr-shot.png`;
    const r = await read(`${base}/article`,
      { ...o, render: true, screenshot: shot });
    expect(r.rendered).toBe(true);
    expect((await import("node:fs")).existsSync(shot)).toBe(true);
  });

  it("gives a markdown or plain-text page as it is", async () => {
    for (const p of ["/page.md", "/llms.txt"]) {
      const r = await read(`${base}${p}`, o);
      expect(r.markdown).toContain("# Index\n\n- [A](https://x.test/a.md)");
      expect(r.title).toBe("Index");
      expect(r.rendered).toBe(false);
    }
  });

  it("reads a PDF", async () => {
    const r = await read(`${base}/file.pdf`, o);
    expect(r.markdown).toContain("Hello from a PDF");
    expect(r.notes.join(" ")).toMatch(/PDF, 1 page/);
  });

  it("marks a single read that robots disallows, and goes on", async () => {
    forgetRobots();
    const r = await read(`${base}/private`, o);
    expect(r.notes).toContain("robots disallows");
    expect(r.markdown).toContain("word99");
  });

  it("reports a sign-in wall, plain and rendered", async () => {
    const a = await read(`${base}/members`, o);
    expect(a.markdown).toBe("");
    expect(a.notes.join(" ")).toMatch(/sign-in/);
    const b = await read(`${base}/login-spa`, o);
    expect(b.markdown).toBe("");
    expect(b.notes.join(" ")).toMatch(/sign-in wall/);
  });

  it("refuses private and local addresses", async () => {
    for (const u of ["http://10.0.0.5/", "http://localhost:80/",
      "http://169.254.169.254/", "ftp://example.com/"]) {
      await expect(read(u, { gapMs: 0 })).rejects.toThrow(/refused/);
    }
  });

  it("cuts a page at the size cap", async () => {
    const r = await read(`${base}/big`, o);
    expect(r.notes.join(" ")).toMatch(/cut at 5242880 bytes/);
  });

  it("cuts the text at maxChars", async () => {
    const r = await read(`${base}/article`, { ...o, maxChars: 50 });
    expect(r.markdown.length).toBe(50);
    expect(hits.length).toBeGreaterThan(0);
  });
});

describe("4ef-c: sites that shut out AI agents", () => {
  const shut = [
    "https://www.behance.net/search/projects?search=profile",
    "https://elements.envato.com/x", "https://www.designrush.com/a",
    "https://magnific.com/vectors", "https://dribbble.com/search/x",
  ];
  it.each(shut)("4ef-c: %s is refused before any request", async (u) => {
    await expect(read(u, o)).rejects.toThrow(/shuts out AI agents/);
  });
  it("4ef-c: the rest of dribbble and other sites are not caught", () => {
    expect(shutOut("https://dribbble.com/tags/logo")).toBeNull();
    expect(shutOut("https://example.com/behance.net")).toBeNull();
    expect(shutOut("not a url")).toBeNull();
  });
});

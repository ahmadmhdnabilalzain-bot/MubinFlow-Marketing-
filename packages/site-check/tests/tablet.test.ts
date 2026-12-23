import { describe, expect, it } from "vitest";
import { runSiteCheck, type Deps } from "../src/run";
import { tabletItem, tagOf, tagsOf, TABLET_CHECK } from "../src/tablet";
import { BAR_NEVER } from "../src/never";
import { readFileSync } from "node:fs";
import type { BarResult } from "../src/bar/index.mjs";

const PNG = Buffer.from([137, 80, 78, 71]);
const OK = [{ id: "overflow", status: "PASS" as const,
  evidence: "no sideways scroll in 12 stops" },
{ id: "first frame", status: "PASS" as const,
  evidence: "panel cover 768px: 20%; limit 40%" }];

function deps(results: BarResult[], log: string[] = []): Deps {
  return {
    lock: async () => ({ browser: {} as never, prepare: async () => {},
      stopped: () => null, stop: () => {}, close: async () => {} }),
    bar: async (_b, bo) => ({ results, pictures: (bo.widths ?? [])
      .map((width) => ({ width, bytes: PNG, ext: "png" as const })) }),
    walk: async (w) => { log.push(w.phone ? "phone" : "desktop");
      return []; },
  };
}
const OPTS = { url: "http://127.0.0.1:1/", lang: "en" as const,
  widths: [375, 768, 1440] };

describe("tablet width tags", () => {
  it("tags 768 to 1023 as tablet", () => {
    expect([320, 767, 768, 1023, 1024].map(tagOf)).toEqual(
      ["phone", "phone", "tablet", "tablet", "desktop"]);
    expect(tagsOf([1440, 768, 375])).toEqual(["phone", "tablet", "desktop"]);
  });
});

describe("tabletItem", () => {
  it("passes a tablet width with no break", () => {
    expect(tabletItem(OK, [768])).toMatchObject({ id: TABLET_CHECK,
      status: "PASS", never: ["L8"] });
  });
  it("fails a sideways scroll at 768", () => {
    const bad = [{ id: "overflow", status: "FAIL" as const,
      evidence: "1 of 12 stops: 768px y=0 (900>768)" }, OK[1]!];
    const r = tabletItem(bad, [375, 768]);
    expect(r.status).toBe("FAIL");
    expect(r.evidence).toContain("768px sideways scroll");
  });
  it("does not fail a phone-only break", () => {
    const bad = [{ id: "overflow", status: "FAIL" as const,
      evidence: "1 of 12 stops: 375px y=0 (400>375)" }, OK[1]!];
    expect(tabletItem(bad, [375, 768]).status).toBe("PASS");
  });
  it("fails a first frame covered past the limit at 1000", () => {
    const bad = [OK[0]!, { id: "first frame", status: "FAIL" as const,
      evidence: "panel cover 1000px: 62% by hero; limit 40%" }];
    expect(tabletItem(bad, [1000]).status).toBe("FAIL");
  });
  it("is not ruled out when the overflow list was cut", () => {
    const cut = [{ id: "overflow", status: "FAIL" as const,
      evidence: "9 of 30 stops: 320px y=0 (1>0); 320px y=1 (1>0); "
        + "375px y=0 (1>0); 375px y=1 (1>0)" }, OK[1]!];
    expect(tabletItem(cut, [320, 768]).status).toBe("FAIL");
  });
  it("is INFO when no tablet width was asked", () => {
    expect(tabletItem(OK, [375, 1440]).status).toBe("INFO");
  });
});

describe("runSiteCheck at a tablet width", () => {
  it("names the tablet check among the checks", async () => {
    const r = await runSiteCheck(OPTS, deps(OK));
    expect(r.checks.find((c) => c.id === TABLET_CHECK)?.status)
      .toBe("PASS");
  });
  it("fails the tablet check on a planted break", async () => {
    const bad = [{ id: "overflow", status: "FAIL" as const,
      evidence: "1 of 12 stops: 768px y=800 (1000>768)" }, OK[1]!];
    const r = await runSiteCheck(OPTS, deps(bad));
    expect(r.checks.find((c) => c.id === TABLET_CHECK)?.status)
      .toBe("FAIL");
  });
  it("walks a tablet width with the desktop profile, once", async () => {
    const log: string[] = [];
    await runSiteCheck({ ...OPTS, widths: [768, 1440] }, deps(OK, log));
    expect(log).toEqual(["desktop"]);
  });
  it("says in the notes when no tablet width was asked", async () => {
    const r = await runSiteCheck({ ...OPTS, widths: [375, 1440] }, deps(OK));
    expect(r.checks.some((c) => c.id === TABLET_CHECK)).toBe(false);
    expect(r.notes.join(" ")).toContain(TABLET_CHECK);
  });
});

describe("the tablet check is named in the docs", () => {
  it("is in the README and has no bar-id clash", () => {
    const text = readFileSync(new URL("../README.md", import.meta.url),
      "utf8");
    expect(text).toContain(TABLET_CHECK);
    expect(Object.keys(BAR_NEVER)).not.toContain(TABLET_CHECK);
  });
});

// A real browser: a small built page, and the same page with a break
// planted only at tablet widths. Skipped when no Chromium is present.
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll } from "vitest";
import { findChromium } from "@payroll/marketing-site-look";

const PAGE = `<!doctype html><html lang="en"><head><title>Cafe</title>
<style>body{margin:0;font:16px Arial;color:#222}
h1{font:700 48px Georgia;margin:0;padding:40px}p{padding:0 40px}
a{color:#036}a:hover,a:focus{color:#c00;outline:2px solid #c00}
.s{height:600px}@media(min-width:768px) and (max-width:1023px){
.t{width:1400px;height:4px;background:#000}}</style></head><body>
<h1>Coffee by the sea</h1><p>Roasted every day in Dubai.</p>
<p><a href="/menu">See the menu</a></p><div class="s"></div>
<p>Open every day from seven.</p><div class="s"></div>
<div class="t"></div></body></html>`;
let srv: Server;
let base = "";
beforeAll(async () => {
  srv = createServer((q, r) => {
    r.setHeader("content-type", "text/html");
    r.end(q.url?.startsWith("/bad") ? PAGE
      : PAGE.replace('<div class="t"></div>', ""));
  });
  await new Promise<void>((ok) => srv.listen(0, "127.0.0.1", ok));
  base = `http://127.0.0.1:${(srv.address() as AddressInfo).port}`;
});
afterAll(() => { srv?.close(); });

const live = findChromium() !== null ? describe : describe.skip;
live("the tablet check in a real browser", () => {
  const go = (p: string) => runSiteCheck({ url: base + p, lang: "en",
    widths: [375, 768, 1440], allowLocal: true, seconds: 150 });
  const tab = (r: Awaited<ReturnType<typeof go>>) =>
    r.checks.find((c) => c.id === TABLET_CHECK);

  it("passes a built page at tablet width", async () => {
    expect(tab(await go("/"))).toMatchObject({ status: "PASS" });
  }, 180000);
  it("fails a layout break that shows only at tablet width", async () => {
    const r = await go("/bad");
    expect(tab(r)).toMatchObject({ status: "FAIL" });
    expect(tab(r)!.evidence).toContain("768px");
    expect(r.checks.find((c) => c.id === "overflow")!.evidence)
      .toContain("768px");
  }, 180000);
});

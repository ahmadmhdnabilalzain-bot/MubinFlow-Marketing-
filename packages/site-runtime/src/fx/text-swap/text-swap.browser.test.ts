import { createServer, type Server } from "node:http";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { build } from "esbuild";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser, Page } from "playwright-core";
import { launch } from "../../../tests/serve";

// Set PROOF_DIR to also file the frames.
const PROOF = process.env["PROOF_DIR"];
let server: Server, url = "", browser: Browser, js = "";

beforeAll(async () => {
  const out = await build({
    entryPoints: [new URL("./browser-entry.ts", import.meta.url).pathname],
    bundle: true, format: "esm", write: false, target: "es2022",
    platform: "browser", logLevel: "error",
  });
  js = out.outputFiles[0]!.text;
  server = createServer((req, res) => {
    if (req.url === "/main.js") {
      res.writeHead(200, { "content-type": "text/javascript" }).end(js);
    } else {
      res.writeHead(200, { "content-type": "text/html" }).end(
        '<!doctype html><meta charset="utf-8"><body><div id="a"></div>' +
        '<script type="module" src="/main.js"></script>');
    }
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  url = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
  browser = await launch();
});
afterAll(async () => { await browser.close(); server.close(); });

async function open(dir = "ltr"): Promise<Page> {
  const page = await browser.newPage({ viewport: { width: 800, height: 400 } });
  page.on("pageerror", (e) => { throw e; });
  await page.goto(url);
  await page.waitForFunction(() => "__ts" in window);
  await page.evaluate((d) => { document.documentElement.dir = d; }, dir);
  return page;
}

const PH = ["Dubai clinics", "Abu Dhabi cafes", "Sharjah studios"];

describe("rotating phrase", () => {
  it("cycles in order, on time, announcing each phrase once", async () => {
    const page = await open();
    const r = await page.evaluate((ph) => {
      const w = window as never as { __ts: any };
      const clock = w.__ts.manualClock(), el = document.getElementById("a")!;
      const rot = w.__ts.mountRotator(el, ph, w.__ts.env(false),
        { dwell: 1000, flip: 400, clock });
      const live = el.querySelector("[aria-live]")!;
      const mo = new MutationObserver(() => {});
      mo.observe(live, { childList: true, characterData: true, subtree: true });
      const face = el.querySelector(".mf-rot-face") as HTMLElement;
      const seen: string[] = [];
      const at = (ms: number) => {
        clock.tick(ms);
        seen.push(face.textContent!);
      };
      at(999); at(1); at(200); at(200); at(1000); at(400); at(900);
      const writes = mo.takeRecords().length;
      return { seen, live: live.getAttribute("aria-live"),
        atomic: live.getAttribute("aria-atomic"), text: live.textContent,
        hiddenFace: face.getAttribute("aria-hidden"), writes,
        idx: rot.index() };
    }, PH);
    expect(r.seen).toEqual([PH[0], PH[0], PH[1], PH[1], PH[1], PH[2], PH[2]]);
    expect(r.live).toBe("polite");
    expect(r.atomic).toBe("true");
    expect(r.hiddenFace).toBe("true");
    expect(r.text).toBe(PH[2]);
    expect(r.idx).toBe(2);
    // Two phrase changes happened: exactly one write for each.
    expect(r.writes).toBe(2);
    await page.close();
  });

  it("swaps the text at the middle of the flip", async () => {
    const page = await open();
    const seen = await page.evaluate((ph) => {
      const w = window as never as { __ts: any };
      const clock = w.__ts.manualClock(), el = document.getElementById("a")!;
      w.__ts.mountRotator(el, ph, w.__ts.env(false),
        { dwell: 1000, flip: 400, clock });
      const face = el.querySelector(".mf-rot-face") as HTMLElement;
      clock.tick(1000);
      const a = [face.textContent, face.style.transform];
      clock.tick(200);
      return [a, [face.textContent, face.style.transform]];
    }, PH);
    expect(seen[0]).toEqual([PH[0], "rotateY(90deg)"]);
    expect(seen[1]![0]).toBe(PH[1]);
    expect(seen[1]![1]).toBe("rotateY(0deg)");
    await page.close();
  });

  it("mirrors the flip in a right-to-left page", async () => {
    const turns: string[] = [];
    for (const dir of ["ltr", "rtl"]) {
      const page = await open(dir);
      turns.push(await page.evaluate((ph) => {
        const w = window as never as { __ts: any };
        const clock = w.__ts.manualClock(), el = document.getElementById("a")!;
        w.__ts.mountRotator(el, ph, w.__ts.env(false),
          { dwell: 1000, flip: 400, clock });
        clock.tick(1000);
        return (el.querySelector(".mf-rot-face") as HTMLElement)
          .style.transform;
      }, PH));
      await page.close();
    }
    expect(turns).toEqual(["rotateY(90deg)", "rotateY(-90deg)"]);
  });

  it("swaps without any motion when motion is reduced", async () => {
    const page = await open();
    const r = await page.evaluate((ph) => {
      const w = window as never as { __ts: any };
      const clock = w.__ts.manualClock(), el = document.getElementById("a")!;
      w.__ts.mountRotator(el, ph, w.__ts.env(true),
        { dwell: 1000, flip: 400, clock });
      const face = el.querySelector(".mf-rot-face") as HTMLElement;
      clock.tick(1000);
      return { text: face.textContent, transform: face.style.transform,
        transition: face.style.transition };
    }, PH);
    expect(r).toEqual({ text: PH[1], transform: "", transition: "" });
    await page.close();
  });
});

describe("split-flap board", () => {
  const PL = ["DUBAI", "AUH 07",
    "\u0645\u0631\u062d\u0628\u0627 \u062f\u0628\u064a"];
  const run = (reduced: boolean, ms: number[]) => async (page: Page) =>
    page.evaluate(([ph, red, times]) => {
      const w = window as never as { __ts: any };
      const clock = w.__ts.manualClock(), el = document.getElementById("a")!;
      const b = w.__ts.mountFlapBoard(el, ph, w.__ts.env(red),
        { cols: 6, dwell: 1000, stepMs: 50, stagger: 30, clock });
      const log: string[][] = [];
      for (const t of times as number[]) { clock.tick(t); log.push(b.cells()); }
      const live = el.querySelector("[aria-live]")!;
      return { log, live: live.textContent, cols: el.querySelectorAll(
        ".mf-cell").length, hidden: (el.querySelector(".mf-cell") as Element)
        .getAttribute("aria-hidden"), polite: live.getAttribute("aria-live") };
    }, [PL, reduced, ms] as const);

  it("clacks to each phrase and settles on the exact text", async () => {
    const page = await open();
    const r = await run(false, [1000, 1500, 1000])(page);
    expect(r.log[1]).toEqual(["A", "U", "H", " ", "0", "7"]);
    expect(r.log[2]).toEqual(
      ["\u0645\u0631\u062d\u0628\u0627", "\u062f\u0628\u064a", " ", " ", " ",
        " "]);
    expect(r.cols).toBe(6);
    expect(r.hidden).toBe("true");
    expect(r.polite).toBe("polite");
    await page.close();
  });

  it("moves through intermediate flaps, not straight to the end", async () => {
    const page = await open();
    const r = await run(false, [1000, 60])(page);
    const from = ["D", "U", "B", "A", "I", " "];
    const to = ["A", "U", "H", " ", "0", "7"];
    expect(r.log[1]).not.toEqual(from);
    expect(r.log[1]).not.toEqual(to);
    // Column 0 is mid-drum: neither where it began nor where it ends.
    expect([from[0], to[0]]).not.toContain(r.log[1]![0]);
    await page.close();
  });

  it("shows the phrase at once when motion is reduced", async () => {
    const page = await open();
    const r = await run(true, [1000])(page);
    expect(r.log[0]).toEqual(["A", "U", "H", " ", "0", "7"]);
    await page.close();
  });
});

describe("review: flap board reads in the phrase's own direction", () => {
  const AR = ["\u0645\u0631\u062d\u0628\u0627 \u062f\u0628\u064a"];
  const lefts = (page: Page, ph: string[]) => page.evaluate((p) => {
    const w = window as never as { __ts: any };
    const clock = w.__ts.manualClock(), el = document.getElementById("a")!;
    w.__ts.mountFlapBoard(el, p, w.__ts.env(true), { cols: 6, clock });
    return [...el.querySelectorAll(".mf-cell")]
      .map((c) => c.getBoundingClientRect().left);
  }, ph);
  it("Latin text on a right-to-left page reads left to right", async () => {
    const page = await open("rtl");
    const l = await lefts(page, ["DUBAI", "RAK 12"]);
    expect(l[0]!).toBeLessThan(l[4]!);
    await page.close();
  });
  it("Arabic words on a left-to-right page read right to left", async () => {
    const page = await open("ltr");
    const l = await lefts(page, AR);
    expect(l[0]!).toBeGreaterThan(l[1]!);
    await page.close();
  });
  it("an empty board can be asked to show without throwing", async () => {
    const page = await open();
    const r = await page.evaluate(() => {
      const w = window as never as { __ts: any };
      const el = document.getElementById("a")!;
      const b = w.__ts.mountFlapBoard(el, [], w.__ts.env(true), {});
      try { b.show(0); return "ok"; } catch (e) { return String(e); }
    });
    expect(r).toBe("ok");
    await page.close();
  });
});

describe("filing frames", () => {
  it("writes a frame when PROOF_DIR is set", async () => {
    if (!PROOF) return;
    mkdirSync(PROOF, { recursive: true });
    const page = await open();
    await page.screenshot({ path: join(PROOF, "blank.png") });
    writeFileSync(join(PROOF, "ok.txt"), "ok\n");
    await page.close();
  });
});

// Checks for the form elements, in a real browser (Chromium): names,
// targets and contrast (the library audit), sideways overflow, Arabic
// reading rules, and reduced motion. Also the ui-bans scan of the
// sources. One result per element and check: "pass" or the reasons.
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync,
  writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { chromium, type Browser, type Page } from "playwright-core";
import type { MarketingIssue } from "../../audit";

const here = dirname(fileURLToPath(import.meta.url));
export type Result = Record<string, string[]>;

const chromePath = () => ["/opt/pw-browsers/chromium",
  process.env["CHROMIUM_PATH"] ?? ""].find((p) => p && existsSync(p))
  ?? (() => { throw new Error("no Chromium; set CHROMIUM_PATH"); })();

export async function buildPage(): Promise<string> {
  const r = await build({ entryPoints: [join(here, "gallery-page.tsx")],
    bundle: true, write: false, minify: true, format: "iife",
    platform: "browser", jsx: "automatic", target: "es2022",
    define: { "process.env.NODE_ENV": '"production"' } });
  const js = r.outputFiles[0]!.text.replace(/<\/script/g, "<\\/script");
  const dir = mkdtempSync(join(tmpdir(), "mf-el-"));
  mkdirSync(dir, { recursive: true });
  const file = join(dir, "index.html");
  writeFileSync(file, `<!doctype html><html><head><meta charset="utf-8">`
    + `<meta name="viewport" content="width=device-width,initial-scale=1">`
    + `</head><body style="margin:0"><div id="app"></div>`
    + `<script>${js}</script></body></html>`);
  return file;
}

type View = { lang: "en" | "ar"; mode: "light" | "dark"; width: number;
  reduced?: boolean };
async function open(b: Browser, file: string, v: View): Promise<Page> {
  const page = await b.newPage({ viewport: { width: v.width, height: 900 },
    reducedMotion: v.reduced ? "reduce" : "no-preference" });
  await page.addInitScript("window.__name = (f) => f");
  await page.goto(`file://${file}?lang=${v.lang}&mode=${v.mode}`);
  await page.waitForSelector("[data-spec]");
  if (!v.reduced) await page.waitForTimeout(500); // pop-in and shake end
  return page;
}

/** Runs in the page: per spec id, the problems seen. */
function inPage(): Record<string, string[]> {
  const w = window as unknown as { marketingAudit:
    (r: Element) => { rule: string; detail: string }[] };
  const out: Record<string, string[]> = {};
  const add = (id: string, m: string) => (out[id] ??= []).push(m);
  document.querySelectorAll("[data-spec]").forEach((s) => {
    const id = s.getAttribute("data-spec")!;
    out[id] = w.marketingAudit(s.querySelector("[data-sample]")!)
      .map((i) => `${i.rule}: ${i.detail}`);
    s.querySelectorAll("[data-sample] *").forEach((e) => {
      if (e.closest("[aria-hidden=true]")) return;
      const r = e.getBoundingClientRect();
      if (r.right > innerWidth + 1 || r.left < -1) add(id, "overflow");
    });
  });
  return out;
}

/** Runs in the page, in Arabic: body size, line height, tracking. */
function arabicInPage(): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  document.querySelectorAll("[data-spec]").forEach((s) => {
    const id = s.getAttribute("data-spec")!;
    out[id] = [];
    s.querySelectorAll("label,p,span,output,button").forEach((e) => {
      const t = (e.textContent ?? "").trim();
      if (!/[\u0600-\u06FF]/.test(t)) return;
      const c = getComputedStyle(e);
      if (c.letterSpacing !== "normal" && parseFloat(c.letterSpacing) !== 0)
        out[id]!.push("arabic letter-spacing");
      if (parseFloat(c.fontSize) < 14) out[id]!.push("arabic text too small");
      if (document.dir !== "rtl" && getComputedStyle(document
        .querySelector(".mf-root")!).direction !== "rtl")
        out[id]!.push("not right to left");
    });
  });
  return out;
}

const merge = (into: Result, from: Record<string, string[]>, tag: string) => {
  for (const [id, list] of Object.entries(from)) {
    (into[id] ??= []).push(...list.map((m) => `${tag}: ${m}`));
  }
};

export async function runBrowserChecks(): Promise<
  { responsive: Result; arabic: Result; motion: string[] }> {
  const file = await buildPage();
  const b = await chromium.launch({ executablePath: chromePath(),
    args: ["--no-sandbox"] });
  const responsive: Result = {}, arabic: Result = {};
  for (const lang of ["en", "ar"] as const) {
    for (const mode of ["light", "dark"] as const) {
      for (const width of [390, 1440]) {
        const p = await open(b, file, { lang, mode, width });
        merge(responsive, await p.evaluate(inPage),
          `${lang} ${mode} ${width}`);
        if (lang === "ar") merge(arabic, await p.evaluate(arabicInPage),
          `${mode} ${width}`);
        await p.close();
      }
    }
  }
  const motion: string[] = [];
  const rp = await open(b, file, { lang: "en", mode: "light", width: 1440,
    reduced: true });
  await rp.waitForTimeout(300);
  const running = await rp.evaluate(() => document.getAnimations()
    .filter((a) => a.playState === "running").length);
  if (running > 0) motion.push(`${running} animations run when reduced`);
  await rp.close();
  const np = await open(b, file, { lang: "en", mode: "light", width: 1440 });
  const alive = await np.evaluate(() => document.getAnimations().length);
  if (alive === 0) motion.push("no animation even when allowed");
  await np.close();
  await b.close();
  return { responsive, arabic, motion };
}

/** Plants a bad element on the page (no name, a 20 px target, a wide
 * box) and says what the checks find: proof that they can fail. */
export async function plantedFaults(): Promise<string[]> {
  const file = await buildPage();
  const b = await chromium.launch({ executablePath: chromePath(),
    args: ["--no-sandbox"] });
  const p = await open(b, file, { lang: "en", mode: "light", width: 390 });
  await p.evaluate(() => {
    const d = document.createElement("div");
    d.setAttribute("data-spec", "bad");
    d.innerHTML = '<div data-sample><button style="inline-size:20px;'
      + 'block-size:20px"></button><div style="inline-size:900px">x'
      + "</div></div>";
    document.body.appendChild(d);
  });
  const out = (await p.evaluate(inPage))["bad"] ?? [];
  await b.close();
  return out;
}

export const sources = (): { name: string; text: string }[] =>
  readdirSync(here).filter((f) => /\.(tsx?|ts)$/.test(f)
    && !/check|test|records|gallery-page|verdicts|sheet/.test(f))
    .map((f) => ({ name: f, text: readFileSync(join(here, f), "utf8") }));

export type { MarketingIssue };

// capture(url, opts): the pictures, sections, brand look, assets,
// recording, structure and (if asked) a model's reading of one page.
// Nothing is typed, sent or signed in; a wall is reported, not passed.
import {
  mkdirSync, mkdtempSync, readdirSync, statSync, writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { marketingSiteAddressCheck } from "@payroll/contract";
import { shutOut } from "@payroll/marketing-web-read";
import {
  describeAll, recordScroll, robotsVerdict,
} from "./extra-steps";
import { readAssetList, readBrand, readStructure } from "./extras";
import { makeGate } from "./gate";
import { readMeasures, type Measures } from "./measures";
import {
  Failed, Refused, lockedBrowser, openScene, type Locked, type SizeName,
} from "./scene";
import { MAX_HEIGHT, captureView } from "./view";
import { NOTICE, type CaptureOptions, type CaptureResult, type Manifest,
  type ViewResult } from "./types";

const files = (dir: string, base = ""): string[] =>
  readdirSync(dir).flatMap((n) => statSync(join(dir, n)).isDirectory()
    ? files(join(dir, n), `${base}${n}/`) : [`${base}${n}`]).sort();

async function run(url: string, o: CaptureOptions, out: string,
  ms: number, hold?: { l?: Locked }): Promise<Manifest> {
  const l = await lockedBrowser(o);
  if (hold) hold.l = l;
  try {
    const host = new URL(url).hostname.toLowerCase();
    const hosts = [host, host.replace(/^www\./, ""), `www.${host
      .replace(/^www\./, "")}`];
    const gate = makeGate();
    if (!o.ignoreRobots) {
      const no = await robotsVerdict(l, o, url, hosts, gate, ms);
      if (no !== null) throw new Refused(no);
    }
    const sizes: SizeName[] = o.widths?.length
      ? [...new Set(o.widths)].map((w): SizeName => `w${w}`)
      : o.phoneOnly ? ["phone"] : ["desktop", "phone"];
    const views: ViewResult[] = [];
    const langNotes: string[] = [];
    let m: Partial<Manifest> = {};
    let measures: Measures | undefined;
    for (const [i, size] of sizes.entries()) {
      const sc = await openScene(l, o, url, size, hosts, gate, ms);
      try {
        const v = await captureView(l, sc, size, out, o.gpu === true);
        views.push(v);
        if (sc.langNote) langNotes.push(`${size}: ${sc.langNote}`);
        if (i === 0) measures = await readMeasures(sc.page);
        if (i === 0) m = { status: sc.status, finalUrl: sc.finalUrl,
          brand: await readBrand(sc, out, v),
          assets: await readAssetList(sc, v, out, o.assets === true),
          structure: await readStructure(sc, out, o) };
        if (sc.net.stop !== null) throw new Refused(sc.net.stop);
      } finally { await sc.context.close().catch(() => undefined); }
    }
    const video = o.video ? await recordScroll(l, o, url, sizes[0]!,
      hosts, gate, ms, out) : null;
    const description = await describeAll(o, out, views);
    const manifest: Manifest = { notice: NOTICE, url, finalUrl:
      m.finalUrl ?? url, status: m.status ?? 0,
    capturedAt: new Date().toISOString(), out, views,
    brand: m.brand, assets: m.assets ?? [], structure: m.structure,
    video, files: [], ...(measures ? { measures } : {}), description,
    notes: [...langNotes, ...notes(views)] };
    writeFileSync(join(out, "manifest.json"), JSON.stringify(manifest, null,
      2));
    manifest.files = files(out);
    writeFileSync(join(out, "manifest.json"), JSON.stringify(manifest, null,
      2));
    return manifest;
  } finally { await l.close(); }
}

/** One try within `seconds`; when the time is up the browser is closed
 * so the try ends and takes nothing from the next one. */
type Once = (url: string, o: CaptureOptions, out: string, ms: number) =>
  Promise<Manifest>;
const attempt = (seconds: number): Once => async (url, o, out, ms) => {
  const hold: { l?: Locked } = {};
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<never>((_, no) => { timer = setTimeout(() => {
    void hold.l?.close();
    no(new Failed(`the capture took longer than ${seconds} seconds`));
  }, seconds * 1000); });
  try { return await Promise.race([run(url, o, out, ms, hold), late]); }
  finally { clearTimeout(timer); }
};

/** A page that was too heavy to load or to draw in time (a refusal as
 * heavy, a time-out, a picture that would not come) is tried once more
 * with video, audio and 3D drawing left out, and the manifest says so.
 * A wall, a bot check or a robots refusal is never retried. */
export async function heavyRetry(url: string, o: CaptureOptions,
  out: string, ms: number, once: Once): Promise<Manifest> {
  let why = "";
  try { return await once(url, o, out, ms); } catch (e) {
    const heavy = e instanceof Refused && /heavier than a look/
      .test(e.message);
    if (o.lite || (e instanceof Refused && !heavy)) throw e;
    why = String((e as Error).message).split("\n")[0]!.slice(0, 120);
  }
  const m = await once(url, { ...o, lite: true }, out, ms);
  m.notes.unshift(`the first try failed (${why}); the page was taken again `
    + "with video, audio and 3D drawing left out, so the pictures show it "
    + "without them");
  writeFileSync(join(out, "manifest.json"), JSON.stringify(m, null, 2));
  return m;
}

function notes(views: ViewResult[]): string[] {
  const n: string[] = [];
  for (const v of views) {
    if (v.consent.seen) n.push(`${v.size}: a cookie banner was there`
      + (v.consent.dismissedWith ? `; closed with "${v.consent.dismissedWith
      }"` : "; no refusal button, left as it was"));
    if (v.loaderOnly) n.push(`${v.size}: the page showed only a loader; `
      + "no real content came in the wait, so the pictures show the "
      + "loader");
    else if (!v.ready) n.push(`${v.size}: the page was still changing `
      + "when the wait ran out; the pictures may be partial");
    if (v.canvas?.found && !v.canvas.drawn) n.push(`${v.size}: the `
      + `page's canvas stayed one flat colour for ${Math.round(
        v.canvas.waitedMs / 1000)} seconds; the pictures show it blank`);
    if (v.sectionsSkipped > 0) n.push(`${v.size}: ${v.sectionsSkipped} `
      + "section pictures were left out; the page grew shorter");
    if (v.truncated) n.push(`${v.size}: the page is ${v.pageHeightPx}px `
      + `tall; the picture holds the first ${MAX_HEIGHT}px, the rest is `
      + "left out");
    if (v.canvasesHidden > 0) n.push(`${v.size}: the page was too heavy `
      + `to draw in time; ${v.canvasesHidden} moving canvases were hidden `
      + "for the pictures");
    if (v.stitched) n.push(`${v.size}: the page was too heavy for one `
      + "full picture; it was taken a screen at a time and joined");
    if (v.retriedWait) n.push(`${v.size}: no real content came at first; `
      + "the wait was run again, longer, with a scroll");
    if (v.fixedElementsHeld > 0) n.push(`${v.size}: ${v.fixedElementsHeld
    } fixed parts were held in place so each shows once`);
  }
  return n;
}

/** Captures one page into a folder and returns its manifest. */
export async function capture(url: string, opts: CaptureOptions = {}):
  Promise<CaptureResult> {
  const shut = shutOut(url);
  if (shut !== null) return { ok: false, status: "refused", why: shut };
  const a = opts.allowLocal ? { ok: true as const, url }
    : marketingSiteAddressCheck(url);
  if (!a.ok) return { ok: false, status: "refused", why: a.why };
  const seconds = opts.seconds ?? 120;
  const out = opts.out ?? mkdtempSync(join(tmpdir(), "web-capture-"));
  mkdirSync(out, { recursive: true });
  try {
    const ms = Math.min(opts.loadSeconds ?? 45, seconds) * 1000;
    const manifest = await heavyRetry(a.url, opts, out, ms,
      attempt(seconds));
    return { ok: true, manifest };
  } catch (e) {
    const why = String((e as Error).message).split("\n")[0]!.slice(0, 300);
    return { ok: false, status: e instanceof Refused
      ? (/sign-in/.test(why) ? "walled" : "refused") : "failed", why };
  }
}

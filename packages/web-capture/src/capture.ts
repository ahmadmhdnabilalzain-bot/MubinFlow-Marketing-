// capture(url, opts): the pictures, sections, brand look, assets,
// recording, structure and (if asked) a model's reading of one page.
// Nothing is typed, sent or signed in; a wall is reported, not passed.
import {
  mkdirSync, mkdtempSync, readdirSync, statSync, writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { marketingSiteAddressCheck } from "@payroll/contract";
import {
  describeAll, recordScroll, robotsVerdict,
} from "./extra-steps";
import { readAssetList, readBrand, readStructure } from "./extras";
import { makeGate } from "./gate";
import { readMeasures, type Measures } from "./measures";
import {
  Failed, Refused, lockedBrowser, openScene, type SizeName,
} from "./scene";
import { captureView } from "./view";
import { NOTICE, type CaptureOptions, type CaptureResult, type Manifest,
  type ViewResult } from "./types";

const files = (dir: string, base = ""): string[] =>
  readdirSync(dir).flatMap((n) => statSync(join(dir, n)).isDirectory()
    ? files(join(dir, n), `${base}${n}/`) : [`${base}${n}`]).sort();

async function run(url: string, o: CaptureOptions, out: string,
  ms: number): Promise<Manifest> {
  const l = await lockedBrowser(o);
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
        const v = await captureView(l, sc, size, out, o);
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
    if (v.sectionsSkipped > 0) n.push(`${v.size}: ${v.sectionsSkipped} `
      + "section pictures were left out; the page grew shorter");
    if (v.truncated) n.push(`${v.size}: the page is taller than the `
      + "picture; only the top part is shown");
    if (v.fixedElementsHeld > 0) n.push(`${v.size}: ${v.fixedElementsHeld
    } fixed parts were held in place so each shows once`);
  }
  return n;
}

/** Captures one page into a folder and returns its manifest. */
export async function capture(url: string, opts: CaptureOptions = {}):
  Promise<CaptureResult> {
  const a = opts.allowLocal ? { ok: true as const, url }
    : marketingSiteAddressCheck(url);
  if (!a.ok) return { ok: false, status: "refused", why: a.why };
  const seconds = opts.seconds ?? 120;
  const out = opts.out ?? mkdtempSync(join(tmpdir(), "web-capture-"));
  mkdirSync(out, { recursive: true });
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<never>((_, no) => { timer = setTimeout(() =>
    no(new Failed(`the capture took longer than ${seconds} seconds`)),
  seconds * 1000); });
  try {
    const manifest = await Promise.race([run(a.url, opts, out,
      Math.min(45, seconds) * 1000), late]);
    return { ok: true, manifest };
  } catch (e) {
    const why = String((e as Error).message).split("\n")[0]!.slice(0, 300);
    return { ok: false, status: e instanceof Refused
      ? (/sign-in/.test(why) ? "walled" : "refused") : "failed", why };
  } finally { clearTimeout(timer); }
}

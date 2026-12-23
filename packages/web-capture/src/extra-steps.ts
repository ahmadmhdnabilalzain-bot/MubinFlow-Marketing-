// The steps that are not pictures: robots.txt, the recording and the
// vision reading. Each stands apart so that the main run stays short.
import { mkdirSync, readFileSync, renameSync, rmSync } from "node:fs";
import { join } from "node:path";
import { safeFetch, TooManyRedirects }
  from "@payroll/marketing-web-read";
import { allowed, readStatus, robotsFor, UNREACHABLE }
  from "../../site-look/src/audit-robots";
import type { Gate } from "./gate";
import { dismissConsent } from "./inpage-layout";
import { sizeOf, openScene, type Locked, type SizeName } from "./scene";
import { slowScroll } from "./scroll";
import type { CaptureOptions, Manifest, ViewResult } from "./types";

/** Null if robots.txt allows the page, else the reason. */
export async function robotsVerdict(l: Locked, o: CaptureOptions,
  url: string, hosts: string[], gate: Gate, ms: number):
  Promise<string | null> {
  const u = new URL(url);
  let got = { status: 0, text: "" };
  try {
    const sc = await openScene(l, o, new URL("/robots.txt", u).href,
      "desktop", hosts, gate, ms);
    try {
      got = { status: sc.status, text: sc.status === 200
        ? await sc.page.evaluate(() => document.body.innerText) : "" };
    } finally { await sc.context.close().catch(() => undefined); }
  } catch {
    // as web-read does: a plain fetch, which follows its redirects
    got = await plainRobots(u, o);
  }
  if (readStatus(got.status) === "unreachable-all-disallowed") {
    return `${UNREACHABLE} (it answered ${got.status || "nothing"})`;
  }
  const ok = allowed(robotsFor(got.status, got.text), "mubinflow-capture",
    u.pathname + u.search);
  return ok ? null : "robots.txt does not allow this page for a "
    + "visitor like this one";
}

/** robots.txt asked for without the browser; status 0 is no answer. */
async function plainRobots(u: URL, o: CaptureOptions) {
  try {
    const r = await safeFetch(new URL("/robots.txt", u).href, {
      maxBytes: 512 * 1024, accept: "text/plain",
      ...(o.allowLocal ? { allowLocal: true, gapMs: 0 } : {}) });
    return { status: r.status, text: r.body.toString("utf8") };
  } catch (e) {
    // more than five redirects counts as no file (RFC 9309)
    return { status: e instanceof TooManyRedirects ? 404 : 0, text: "" };
  }
}

/** A short recording of a slow scroll from top to bottom. */
export async function recordScroll(l: Locked, o: CaptureOptions,
  url: string, size: SizeName, hosts: string[], gate: Gate, ms: number,
  out: string): Promise<string | null> {
  const dir = join(out, ".video");
  mkdirSync(dir, { recursive: true });
  const sc = await openScene(l, o, url, size, hosts, gate, ms, { dir });
  try {
    await sc.page.evaluate(dismissConsent);
    await sc.page.waitForTimeout(600);
    await slowScroll(sc.page, { stepPx: Math.round(sizeOf(size).h * 0.3),
      pauseMs: 200, maxMs: 25000, maxHeight: 12000 });
    await sc.page.waitForTimeout(600);
    const v = sc.page.video();
    await sc.context.close();
    const file = v ? await v.path() : null;
    if (!file) return null;
    renameSync(file, join(out, "scroll.webm"));
    return "scroll.webm";
  } finally {
    await sc.context.close().catch(() => undefined);
    rmSync(dir, { recursive: true, force: true });
  }
}

const MAX_READINGS = 12;

/** Asks the caller's vision function about the first screens and the
 * sections; the answers are kept as a model's reading. */
export async function describeAll(o: CaptureOptions, out: string,
  views: ViewResult[]): Promise<Manifest["description"]> {
  const ask = o.describe;
  if (!ask) return null;
  const jobs: { label: string; file: string;
    put?: (t: string) => void }[] = [];
  for (const v of views) {
    jobs.push({ label: `${v.size} first screen`,
      file: v.pictures.first });
    for (const s of v.sections) if (s.picture) jobs.push({
      label: `${v.size} section ${s.index} (${s.role})`, file: s.picture,
      put: (t) => { s.description = t; } });
  }
  const items: { label: string; text: string }[] = [];
  for (const j of jobs.slice(0, MAX_READINGS)) {
    const bytes = new Uint8Array(readFileSync(join(out, j.file)));
    const text = await ask({ label: j.label, mime: "image/png", bytes })
      .catch(() => "(the model gave no answer)");
    j.put?.(text);
    items.push({ label: j.label, text });
  }
  return { notice: "A model's reading of the pictures, not a "
    + "measurement; it may be wrong.", items };
}

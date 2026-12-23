// glance(url): one look at a public profile page the business itself
// links (LEDGER 4ec), the way a person presses the link. One page
// load, one close button at most, one picture of the first screen and
// the visible text; then it stops. Robots rules are not read for this
// one load. Nothing is typed, joined or followed; a sign-in wall is
// reported with what was visible, never passed.
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { marketingSiteAddressCheck } from "@payroll/contract";
import { signInWall } from "../../site-look/src/wall";
import { makeGate, type Gate } from "./gate";
import { Failed, Refused, lockedBrowser, openPage, type Locked }
  from "./scene";
import { NOTICE, type CaptureOptions } from "./types";

export const GLANCE_NOTE = "one look, not insights: what a visitor sees "
  + "on this page at this moment; no posts were collected and no link "
  + "was followed";
const TEXT_CHARS = 6000;

export type GlanceOptions = Pick<CaptureOptions, "out" | "seconds"
  | "upstream" | "chromium" | "allowLocal"> & { gate?: Gate };

export type Glance = {
  notice: string; note: string; url: string; finalUrl: string;
  status: number; capturedAt: string; out: string;
  signInWall: boolean; wallWhy: string | null;
  /** The label of the close button pressed, if one was. */
  closed: string | null;
  title: string; lang: string; text: string; textCut: boolean;
  picture: string; files: string[];
};

export type GlanceResult =
  | { ok: true; glance: Glance }
  | { ok: false; status: "refused" | "failed"; why: string };

/** Presses a plain close button on a banner or prompt, nothing else:
 * never accept, join, sign up or log in. */
export function pressClose(): string | null {
  const CLOSE = /^(close|dismiss|not now|×|✕|x)$/i;
  const shown = (e: Element) => { const r = e.getBoundingClientRect();
    return r.width >= 0 && getComputedStyle(e).visibility !== "hidden"
      && getComputedStyle(e).display !== "none"; };
  const boxes = Array.from(document.querySelectorAll(
    "[role=dialog], [role=alertdialog], [aria-modal=true], "
    + "[id*=cookie i], [class*=cookie i], [id*=consent i], "
    + "[class*=consent i]")).filter(shown);
  for (const b of boxes) {
    const hit = Array.from(b.querySelectorAll("button, [role=button]"))
      .find((x) => shown(x) && CLOSE.test(((x.getAttribute("aria-label")
        ?? "") || (x.textContent ?? "")).trim()));
    if (hit) { const t = ((hit.getAttribute("aria-label") ?? "")
      || (hit.textContent ?? "")).trim();
    (hit as HTMLElement).click(); return t; }
  }
  return null;
}

/** The browser of a look, so that a late one can be closed. */
type Hold = { l?: Locked; late?: boolean };

async function look(url: string, o: GlanceOptions, out: string,
  ms: number, hold: Hold): Promise<Glance> {
  const l = await lockedBrowser(o);
  hold.l = l;
  try {
    if (hold.late) throw new Failed("the glance was given up");
    const host = new URL(url).hostname.toLowerCase();
    const bare = host.replace(/^www\./, "");
    const hosts = [host, bare, `www.${bare}`];
    const sc = await openPage(l, o, url, "desktop", hosts,
      o.gate ?? makeGate(), ms);
    try {
      const closed = await sc.page.evaluate(pressClose);
      if (closed !== null) await sc.page.waitForTimeout(400);
      const wall = await signInWall(sc.page, sc.status, url);
      writeFileSync(join(out, "glance.png"),
        await sc.page.screenshot({ type: "png" }));
      const t = await sc.page.evaluate(() => ({
        title: document.title, text: document.body?.innerText ?? "",
        lang: document.documentElement.getAttribute("lang") ?? "" }));
      return { notice: NOTICE, note: GLANCE_NOTE, url,
        finalUrl: sc.finalUrl, status: sc.status,
        capturedAt: new Date().toISOString(), out,
        signInWall: wall !== null, wallWhy: wall, closed,
        title: t.title.slice(0, 200), lang: t.lang.slice(0, 20),
        text: t.text.slice(0, TEXT_CHARS),
        textCut: t.text.length > TEXT_CHARS, picture: "glance.png",
        files: ["glance.png"] };
    } finally { await sc.context.close().catch(() => undefined); }
  } finally { await l.close(); }
}

/** One look at one page; a wall is an answer, not an error. */
export async function glance(url: string, opts: GlanceOptions = {}):
  Promise<GlanceResult> {
  const a = opts.allowLocal ? { ok: true as const, url }
    : marketingSiteAddressCheck(url);
  if (!a.ok) return { ok: false, status: "refused", why: a.why };
  const seconds = opts.seconds ?? 60;
  const out = opts.out ?? mkdtempSync(join(tmpdir(), "web-glance-"));
  mkdirSync(out, { recursive: true });
  let timer: ReturnType<typeof setTimeout> | undefined;
  const hold: Hold = {};
  const late = new Promise<never>((_, no) => { timer = setTimeout(() => {
    hold.late = true;
    void hold.l?.close();
    no(new Failed(`the glance took longer than ${seconds} seconds`));
  }, seconds * 1000); });
  try {
    const g = await Promise.race([look(a.url, opts, out,
      Math.min(45, seconds) * 1000, hold), late]);
    return { ok: true, glance: g };
  } catch (e) {
    const why = String((e as Error).message).split("\n")[0]!.slice(0, 300);
    return { ok: false, status: e instanceof Refused ? "refused"
      : "failed", why };
  } finally { clearTimeout(timer); }
}

import type { CDPSession, Page } from "playwright-core";
import type { FocusSig, Stop } from "./a11y-types";
import { FOCUS_INFO, FOCUS_SIG } from "./a11y-inpage";

/** Role and name of the focused element, from the accessibility tree. */
export async function axOf(cdp: CDPSession):
  Promise<{ role: string; name: string }> {
  const ev = await cdp.send("Runtime.evaluate",
    { expression: "document.activeElement" });
  if (!ev.result.objectId) return { role: "", name: "" };
  const d = await cdp.send("DOM.describeNode",
    { objectId: ev.result.objectId });
  const t = await cdp.send("Accessibility.getPartialAXTree",
    { backendNodeId: d.node.backendNodeId, fetchRelatives: false });
  const n = t.nodes[0];
  return { role: String(n?.role?.value ?? ""),
    name: String(n?.name?.value ?? "") };
}

type Info = Omit<Stop, "role" | "name"> & { body: boolean };

/** The element holding focus now, or null when it is the page itself. */
export async function readStop(page: Page, cdp: CDPSession,
  withStyle: boolean): Promise<Stop | null> {
  const i = await page.evaluate(FOCUS_INFO) as Info;
  if (i.body) return null;
  const { body: _b, ...rest } = i;
  const stop: Stop = { ...rest, ...await axOf(cdp) };
  if (withStyle) {
    const s = await page.evaluate(FOCUS_SIG) as
      { on: FocusSig; off: FocusSig };
    stop.on = s.on; stop.off = s.off;
  }
  return stop;
}

type Rgba = [number, number, number, number];

function rgba(c: string): Rgba | null {
  const m = /rgba?\(([^)]+)\)/.exec(c);
  if (!m) return null;
  const p = (m[1] as string).split(/[ ,/]+/).filter(Boolean).map(Number);
  return [p[0] ?? 0, p[1] ?? 0, p[2] ?? 0, p[3] ?? 1];
}

function lum(c: Rgba): number {
  const f = (v: number) => { const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
}

/** Contrast ratio between two colours, 1 when they match. */
export function ratio(a: string, b: string): number {
  const x = rgba(a), y = rgba(b);
  if (!x || !y) return a === b ? 1 : 21;
  const [hi, lo] = [lum(x), lum(y)].sort((p, q) => q - p);
  return ((hi as number) + 0.05) / ((lo as number) + 0.05);
}

const MIN_CHANGE = 1.2;

/** Does focus show? Outline, shadow, or a colour change, measured. */
export function focusShows(on: FocusSig, off: FocusSig):
  { ok: boolean; how: string } {
  const px = parseFloat(on.ow) || 0;
  const line = on.os !== "none" && (px >= 1 || on.os === "auto")
    && rgba(on.oc)?.[3] !== 0;
  if (line && (on.os !== off.os || on.ow !== off.ow || on.oc !== off.oc))
    return { ok: true, how: `outline ${on.os} ${on.ow}` };
  if (on.bs !== off.bs && on.bs !== "none")
    return { ok: true, how: "box shadow" };
  if (on.td !== off.td) return { ok: true, how: "text decoration" };
  for (const [k, n] of [["bg", "background"], ["fg", "text colour"],
    ["bc", "border colour"]] as const)
    if (ratio(on[k], off[k]) >= MIN_CHANGE)
      return { ok: true, how: `${n} contrast change` };
  return { ok: false, how: "no outline, shadow or colour change" };
}

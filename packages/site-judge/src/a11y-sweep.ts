import type { A11yCheck, Session, Stop, Tabbable }
  from "./a11y-types";
import { focusShows, readStop } from "./a11y-focus";
import { RESET, TABBABLE } from "./a11y-inpage";

const BARE = ["", "generic", "none", "presentation", "RootWebArea"];

export interface Sweep {
  stops: Stop[]; tabbable: Tabbable[]; end: "body" | "cycle" | "stuck"
    | "limit";
}

/** Tab through the page from the top, once round. */
export async function sweep(s: Session): Promise<Sweep> {
  const tabbable = await s.page.evaluate(TABBABLE) as Tabbable[];
  await s.page.evaluate(RESET);
  const stops: Stop[] = [];
  const seen = new Set<number>();
  const max = tabbable.length + 5;
  for (let i = 0; i < max; i++) {
    await s.page.keyboard.press("Tab");
    const st = await readStop(s.page, s.cdp, true);
    if (!st) return { stops, tabbable, end: "body" };
    const last = stops[stops.length - 1];
    if (last && last.key === st.key)
      return { stops, tabbable, end: "stuck" };
    if (seen.has(st.key)) return { stops, tabbable, end: "cycle" };
    seen.add(st.key); stops.push(st);
  }
  return { stops, tabbable, end: "limit" };
}

/** From the end, Shift+Tab must retrace the way down, stop by stop. */
export async function backwards(s: Session, w: Sweep): Promise<A11yCheck[]> {
  const out: A11yCheck[] = [];
  const keys = w.stops.map((x) => x.key);
  for (let i = keys.length - 1; i >= 0; i--) {
    await s.page.keyboard.press("Shift+Tab");
    const st = await readStop(s.page, s.cdp, false);
    if (st?.key !== keys[i]) {
      out.push({ id: "shift-tab-order", ok: false, page: s.page.url(),
        element: (w.stops[i] as Stop).element,
        note: "Shift+Tab does not retrace the Tab order" });
      break;
    }
  }
  if (out.length === 0) out.push({ id: "shift-tab-order", ok: true,
    element: "(all)", page: s.page.url(),
    note: "Shift+Tab retraces the Tab order" });
  await s.page.evaluate(RESET);
  return out;
}

/** One stop's own checks: name and role, visible focus. */
export function stopChecks(st: Stop, page: string): A11yCheck[] {
  const named = st.name.trim() !== "" && !BARE.includes(st.role);
  const f = st.on && st.off ? focusShows(st.on, st.off)
    : { ok: false, how: "focus style not measured" };
  return [
    { id: "name-and-role", ok: named, element: st.element, page,
      note: named ? `role ${st.role}, name "${st.name.trim()}"`
        : st.name.trim() === "" ? `role ${st.role || "none"}, no name`
          : `no useful role (${st.role || "none"})` },
    { id: "focus-visible", ok: f.ok, element: st.element, page,
      note: f.ok ? `focus shown by ${f.how}` : f.how },
  ];
}

/** On one row, focus must move the way the text reads. */
function against(st: Stop, p: Stop): boolean {
  if (Math.abs(st.top - p.top) > 10 || st.left === p.left) return false;
  return st.dir === "rtl" ? st.left > p.left : st.left < p.left;
}

/** Tab order checks: no positive tabindex, DOM order, no jump back up. */
export function orderChecks(stops: Stop[], page: string): A11yCheck[] {
  const out: A11yCheck[] = [];
  for (let i = 0; i < stops.length; i++) {
    const st = stops[i] as Stop, p = stops[i - 1];
    const why = st.tabindex > 0 ? "positive tabindex forces an order"
      : p && st.dom < p.dom ? "Tab order runs against the page order"
        : p && st.top < p.top - 120 ? "focus jumps back up the page"
          : p && against(st, p) ? "focus runs against the reading direction"
            : "";
    if (why) out.push({ id: "tab-order", ok: false, element: st.element,
      page, note: why });
  }
  if (out.length === 0) out.push({ id: "tab-order", ok: true, page,
    element: "(all)", note: `${stops.length} stops in page order` });
  return out;
}

/** Reachability and traps, from how the sweep ended. */
export function reachChecks(w: Sweep, page: string): A11yCheck[] {
  const got = new Set(w.stops.map((x) => x.key));
  const miss = w.tabbable.filter((t) => !got.has(t.key));
  const last = w.stops[w.stops.length - 1];
  const out: A11yCheck[] = [];
  if (w.end === "stuck" && last) out.push({ id: "focus-trap", ok: false,
    element: last.element, page, note: "Tab does not move on from here" });
  else if (w.end === "cycle" && miss.length > 0) out.push({
    id: "focus-trap", ok: false, element: last?.element ?? "(page)", page,
    note: `Tab loops back with ${miss.length} control(s) never reached` });
  else out.push({ id: "focus-trap", ok: true, element: "(all)", page,
    note: "Tab leaves every part of the page" });
  if (w.end !== "cycle" || miss.length === 0)
    for (const m of miss) out.push({ id: "reachable", ok: false,
      element: m.element, page, note: "not reached by the Tab key" });
  if (miss.length === 0) out.push({ id: "reachable", ok: true,
    element: "(all)", page, note: `${w.tabbable.length} controls reached` });
  return out;
}

/** All checks the Tab sweep gives for the page now showing. */
export async function sweepChecks(s: Session): Promise<A11yCheck[]> {
  const page = s.page.url();
  const w = await sweep(s);
  const out = [...reachChecks(w, page), ...orderChecks(w.stops, page)];
  for (const st of w.stops) out.push(...stopChecks(st, page));
  if (w.end === "body") out.push(...await backwards(s, w));
  return out;
}

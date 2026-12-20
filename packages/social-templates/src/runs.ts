// Emphasis runs inside a headline: `*italic*`, `**heavy**`, `==marker==`
// and `~glow~` become spans (LEDGER 4vy, T11). Pure text in, markup out.
// A mark that is not closed, or that hugs a space, stays plain text.
import { digitsFor, esc } from "./fit";
import type { Lang } from "./types";

export type RunKind = "italic" | "heavy" | "marker" | "glow";

/** A piece of a headline: plain text, or a run holding more pieces. */
export type Run = { text: string } | { kind: RunKind; kids: Run[] };

const MARKS: [string, RunKind][] = [["**", "heavy"], ["==", "marker"],
  ["*", "italic"], ["~", "glow"]];
const CLASS: Record<RunKind, string> = { italic: "r-i", heavy: "r-b",
  marker: "r-m", glow: "r-g" };

type Piece = { text: string } | { mark: string; kind: RunKind };

/** Splits a headline into text and marks, longest mark first. */
function pieces(s: string): Piece[] {
  const out: Piece[] = [];
  let buf = "";
  for (let i = 0; i < s.length;) {
    const m = MARKS.find(([d]) => s.startsWith(d, i));
    if (!m) { buf += s[i++]; continue; }
    if (buf) out.push({ text: buf });
    buf = "";
    out.push({ mark: m[0], kind: m[1] });
    i += m[0].length;
  }
  if (buf) out.push({ text: buf });
  return out;
}

interface Open { kind: RunKind; mark: string; kids: Run[] }

/** Builds the tree; a mark opens only before a non-space and closes only
 * after one, so "2 * 3 * 4" and a lone "~5" stay text. */
export function runsOf(s: string): Run[] {
  const root: Run[] = [], stack: Open[] = [];
  const kids = () => (stack.length ? stack[stack.length - 1]!.kids : root);
  const add = (r: Run) => {
    const k = kids(), last = k[k.length - 1];
    if (!("text" in r) || !last || !("text" in last)) k.push(r);
    else last.text += r.text;
  };
  const spill = (o: Open, mark: string) => {   // an unclosed run is text
    add({ text: mark });
    for (const k of o.kids) add(k);
  };
  const close = (at: number) => {
    while (stack.length - 1 > at) { const o = stack.pop()!;
      spill(o, o.mark); }
    const o = stack.pop()!;
    if (o.kids.length) add({ kind: o.kind, kids: o.kids });
    else add({ text: o.mark + o.mark });
  };
  const ps = pieces(s);
  ps.forEach((p, n) => {
    if ("text" in p) { add(p); return; }
    const b = ps[n - 1], a = ps[n + 1];
    const closer = !!b && (!("text" in b) || !/\s$/.test(b.text));
    const opener = !!a && (!("text" in a) || !/^\s/.test(a.text));
    const at = stack.map((o) => o.kind).lastIndexOf(p.kind);
    if (closer && at >= 0) close(at);
    else if (opener) stack.push({ kind: p.kind, mark: p.mark, kids: [] });
    else add({ text: p.mark });
  });
  while (stack.length) { const o = stack.pop()!; spill(o, o.mark); }
  return root;
}

const textOf = (rs: Run[]): string => rs.map((r) =>
  "text" in r ? r.text : textOf(r.kids)).join("");

/** What a reader sees: every mark that took effect removed. */
export const visibleOf = (s: string): string => textOf(runsOf(s));

/** Runs the language may draw: Arabic takes marker and weight only. */
const ALLOWED: Record<Lang, RunKind[]> = {
  en: ["italic", "heavy", "marker", "glow"], ar: ["heavy", "marker"] };

/** The headline as safe HTML: text escaped, digits set for the language,
 * each run a span. A run the language may not draw is its plain kids. */
export function runsHtml(s: string, lang: Lang): string {
  const html = (rs: Run[]): string => rs.map((r) => {
    if ("text" in r) return esc(digitsFor(lang, r.text));
    const inner = html(r.kids);
    return ALLOWED[lang].includes(r.kind)
      ? `<span class="rn ${CLASS[r.kind]}">${inner}</span>` : inner;
  }).join("");
  return html(runsOf(s));
}

/** How much wider than plain a headline sets: heavy letters and the
 * padding of a marker take room the fit must leave. 1 means none. */
export function widthFactor(s: string, lang: Lang): number {
  let extra = 0, chars = 0;
  const walk = (rs: Run[], heavy: boolean) => {
    for (const r of rs) {
      if ("text" in r) {
        chars += r.text.length;
        if (heavy) extra += r.text.length * 0.1;
        continue;
      }
      if (r.kind === "marker" && ALLOWED[lang].includes("marker")) {
        extra += 0.6;
      }
      walk(r.kids, heavy || r.kind === "heavy");
    }
  };
  walk(runsOf(s), false);
  return chars ? 1 + extra / chars : 1;
}

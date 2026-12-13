// What the decision names must exist, and must be allowed.
import { fontRecord } from "./fonts";
import { parsePath } from "./geometry";
import { shapeToCmds } from "./shapes";
import { type Identity, isDrawn } from "./types";

export function refuseIfBroken(id: Identity): void {
  const bad: string[] = [];
  const ids = new Set(id.palette.map((c) => c.id));
  const need = (what: string, c: string) => {
    if (!ids.has(c)) bad.push(`${what} names ${c}, not in the palette`);
  };
  need("ink", id.ink); need("paper", id.paper);
  id.mark.shapes.forEach((s, i) => {
    need(`mark shape ${i}`, s.fill);
    if (s.fill === id.paper) {
      bad.push(`mark shape ${i} is filled with the paper colour: ` +
        "draw a hole in the path instead");
    }
  });
  for (const k of ["latin", "arabic"] as const) {
    const w = id.wordmark[k];
    if (!w) continue;
    need(`${k} wordmark`, w.colour);
    if (isDrawn(w)) {
      try { parsePath(w.d); } catch (e) {
        bad.push(`${k} wordmark path: ${(e as Error).message}`);
      }
      continue;
    }
    try {
      const f = fontRecord(w.font);
      if (f.script !== k) bad.push(`${k} wordmark uses ${f.family}, a ` +
        `${f.script} font`);
    } catch (e) { bad.push((e as Error).message); }
  }
  const seen = new Set<number>(), listed = new Map<number, string>();
  for (const m of id.masters ?? []) {
    if (seen.has(m.maxPx)) bad.push(`two masters for ${m.maxPx} px`);
    seen.add(m.maxPx);
    for (const px of m.serves ?? []) {
      const other = listed.get(px);
      if (other) bad.push(`masters ${other} and ${m.id} both serve ${px} px`);
      else listed.set(px, m.id);
    }
    m.shapes.forEach((s, i) => {
      need(`master ${m.id} shape ${i}`, s.fill);
      if (s.fill === id.paper) bad.push(`master ${m.id} shape ${i} is ` +
        "filled with the paper colour: draw a hole in the path instead");
      try { shapeToCmds(s); } catch (e) {
        bad.push(`master ${m.id} shape ${i}: ${(e as Error).message}`);
      }
    });
  }
  for (const c of id.contrast) {
    need("contrast text", c.text); need("contrast background", c.background);
  }
  for (const [k, t] of Object.entries(id.type ?? {})) {
    if (!t) continue;
    for (const f of [t.heading, t.body]) {
      try { fontRecord(f); } catch (e) { bad.push((e as Error).message); }
    }
    if (k === "arabic" && !id.wordmark.arabic) {
      bad.push("an Arabic type family without an Arabic wordmark");
    }
  }
  if (id.palette.length !== ids.size) bad.push("palette ids repeat");
  if (bad.length) throw new KitRefused(bad);
}

export class KitRefused extends Error {
  constructor(public reasons: string[]) {
    super("brand kit refused: " + reasons.join("; "));
  }
}

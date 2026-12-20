// The record of a digital card page for the card gates (LEDGER 4tb):
// built from the same rows, palettes and sizes the page is written
// from (card-parts.ts, card-style.ts, card-css.ts).
import type { Identity } from "@payroll/marketing-brand-kit";
import { INSET, ROLE_TRACKING } from "./card-css";
import { rowsOf, tagline } from "./card-parts";
import { PAIRS, cardPals } from "./card-style";
import { lockupFor, tokensOf } from "./design";
import type { View } from "./gate";
import { label } from "./labels";
import type { SurfBox, SurfLine, SurfRec } from "./surface-rec";

const HEADS = ["ourServices", "ourWork"] as const;

/** The record of one language page of one person. */
export function cardPageRec(id: Identity, v: View, i: number,
  top: boolean): SurfRec {
  const t = tokensOf(id), pal = cardPals(t), p = v.people[i]!;
  const rtl = v.dir === "rtl", L = v.lang, lt = pal.light;
  const phone = p.phone ?? v.phones[0]!, mail = p.email ?? v.email;
  const ln = (role: SurfLine["role"], text: string, sizePx: number,
    weight: number, hex: string, tracking = 0, kind?: SurfLine["kind"],
    island = false): SurfLine => ({ role, text, sizePx, weight, hex,
    tracking, underline: false, island, ...(kind ? { kind } : {}) });
  const lines: SurfLine[] = [
    ln("name", p.name, top ? 40 : 44, 700, lt.tx),
    ln("title", p.title, 15, 500, lt.mu, rtl ? 0 : ROLE_TRACKING),
    ln("org", v.name, 15, 700, lt.br, rtl ? 0 : ROLE_TRACKING),
    ln("tagline", tagline(v.about), 16, 400, lt.tx),
    ...rowsOf(v, phone, mail).map((r) => ln("detail", r.text, 15, 600,
      lt.tx, 0, r.kind, r.island)),
    ...(v.services.length ? HEADS.map((h) => ln("label", rtl ?
      label(h, L) : label(h, L).toUpperCase(), rtl ? 14 : 12, 700, lt.mu,
      rtl ? 0 : 0.12)) : [])];
  const lk = lockupFor(id, L), hPx = top ? 38 : 30;
  const boxes: SurfBox[] = [{ role: "logo", hPx,
    wPx: Math.min(Math.round(hPx * lk.width / lk.height), top ? 210 : 180) },
  { role: "qr", wPx: 200, hPx: 200, hex: t.ink, bg: "#FFFFFF", ecc: "M" }];
  lines.push(ln("label", label("scanToSave", L), 14, 400, lt.mu, 0, "qr"));
  const pairs = (["light", "dark"] as const).flatMap((m) => PAIRS.map(
    ([a, b]): [string, string] => [pal[m][a], pal[m][b]]));
  return { surface: "digital", lang: L, dir: v.dir, htmlDir: v.dir,
    htmlLang: L, insetPx: INSET, lines, boxes, pairs,
    hexes: [...new Set([...Object.values(pal.light),
      ...Object.values(pal.dark), t.ink])] };
}

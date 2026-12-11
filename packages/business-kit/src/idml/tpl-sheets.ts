// A tri-fold, an eight-page A4 company profile and a letterhead.
import type { Lang } from "../types";
import type { Frame, PageSpec, Template } from "./model";
import { base, lab, maker, ph } from "./tpl-common";

const NOTE = "Fonts by name only. Placeholders are in square brackets.";

/** Panel widths left to right. The panel that folds in is 3 mm
 * narrower; a right-to-left edition is the mirror of the same row. */
export const PANELS = {
  outside: [97, 100, 100], inside: [100, 100, 97] } as const;

function folds(ws: number[]): number[] {
  let at = 0;
  return ws.slice(0, -1).map((w) => (at += w));
}

function panelFrames(lang: Lang, side: "outside" | "inside",
  ws: number[]): Frame[] {
  const rtl = lang === "ar", m = maker(false, 297);
  let x = 0;
  const out: Frame[] = [];
  const names = side === "outside"
    ? ["Inside flap", "Back panel", "Cover"] : ["Left", "Centre", "Right"];
  ws.forEach((w, i) => {
    const head = side === "outside" && (rtl ? i === 0 : i === 2)
      ? lab("profile", lang) : ph("Heading");
    const style = head === lab("profile", lang) ? "Display" : "Heading";
    out.push(m.text(x + 8, 12, w - 16, 20, style, head,
      `${names[rtl ? 2 - i : i]} heading`));
    out.push(m.text(x + 8, 40, w - 16, 130, "Body", ph("Text"),
      `${names[rtl ? 2 - i : i]} text`));
    x += w;
  });
  return out;
}

export function triFold(lang: Lang): Template {
  const b = base("tri-fold", "Tri-fold leaflet", lang, [297, 210], false,
    NOTE);
  const row = (k: "outside" | "inside") => lang === "ar"
    ? [...PANELS[k]].reverse() : [...PANELS[k]];
  const page = (name: string, k: "outside" | "inside"): PageSpec => ({
    name, w: 297, h: 210, folds: folds(row(k)),
    frames: panelFrames(lang, k, row(k)) });
  return { ...b, pages: [page("Outside", "outside"),
    page("Inside", "inside")] };
}

const HEADS = (l: Lang): string[] => [lab("profile", l), lab("about", l),
  lab("services", l), ph("Proof"), ph("How we work"), lab("team", l),
  lab("credentials", l), lab("contact", l)];

export function profileA4(lang: Lang): Template {
  const b = base("profile-a4", "Company profile, A4, 8 pages", lang,
    [210, 297], true, NOTE);
  const m = maker(b.rtl, 210);
  const pages: PageSpec[] = HEADS(lang).map((h, i) => ({
    name: String(i + 1), w: 210, h: 297, frames: i === 0 ? [
      m.rect(-3, -3, 216, 150, "Primary", "Cover field"),
      m.text(15, 160, 180, 30, "Display", h, "Cover title"),
      m.text(15, 195, 180, 12, "Subhead", ph("Name and year"),
        "Cover line")] : [
      m.text(15, 15, 180, 14, "Heading", h, "Page heading"),
      m.text(15, 35, 180, 235, "Body", ph("Text"), "Body"),
      m.text(15, 278, 180, 6, "Small", ph("Company") + "  " + String(i + 1),
        "Folio")] }));
  return { ...b, pages };
}

export function letterhead(lang: Lang): Template {
  const b = base("letterhead", "Letterhead, A4", lang, [210, 297], false,
    NOTE);
  const m = maker(b.rtl, 210);
  return { ...b, pages: [{ name: "Letter", w: 210, h: 297, frames: [
    m.rect(20, 14, 20, 14, "Light", "Mark block"),
    m.text(20, 40, 170, 6, "Subhead", ph("Date"), "Date"),
    m.text(20, 60, 170, 190, "Body", ph("Letter text"), "Letter body"),
    m.rect(20, 270, 170, 0.5, "Accent", "Foot rule"),
    m.text(20, 273, 170, 12, "Small", [lab("address", lang),
      lab("phone", lang), lab("email", lang), lab("web", lang)]
      .map((l) => ph(l)).join("  |  "), "Foot details")] }] };
}

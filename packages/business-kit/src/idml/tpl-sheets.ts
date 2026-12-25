// The letterhead template.
import type { Lang } from "../types";
import type { Frame, PageSpec, Template } from "./model";
import { base, lab, maker, ph } from "./tpl-common";

const NOTE = "Fonts by name only. Placeholders are in square brackets.";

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

// Two business cards, one per pattern family. BC1's card library is
// not in this branch, so the families are named here by structure:
// "band" (a colour band and a mark block) and "type-led" (set type on
// plain stock, one rule). The library can map its patterns to these.
import type { Lang } from "../types";
import type { Template } from "./model";
import { base, lab, maker, ph } from "./tpl-common";

const [W, H] = [85, 55];
const NOTE = "Fonts by name only. Placeholders are in square brackets.";

function contact(lang: Lang): string {
  return [lab("phone", lang), lab("email", lang), lab("web", lang)]
    .map((l) => `${l}: ${ph("…")}`).join("\n");
}

export function cardBand(lang: Lang): Template {
  const b = base("card-band", "Business card, band", lang, [W, H], false,
    NOTE);
  const m = maker(b.rtl, W);
  const front = [
    m.rect(-3, -3, 91, 17, "Primary", "Colour band"),
    m.rect(7, 4, 14, 14, "Light", "Mark block"),
    m.text(7, 24, 71, 8, "Heading", ph("Name"), "Name"),
    m.text(7, 33, 71, 6, "Subhead", ph("Title"), "Title"),
  ];
  const back = [
    m.rect(-3, 49, 91, 9, "Accent", "Foot band"),
    m.text(7, 7, 55, 28, "Contact", contact(lang), "Contact"),
    m.text(7, 38, 71, 6, "Small", lab("address", lang) + ": " + ph("…"),
      "Address"),
  ];
  return { ...b, pages: [
    { name: "Front", w: W, h: H, frames: front },
    { name: "Back", w: W, h: H, frames: back }] };
}

export function cardType(lang: Lang): Template {
  const b = base("card-type", "Business card, type-led", lang, [W, H],
    false, NOTE);
  const m = maker(b.rtl, W);
  const front = [
    m.text(7, 16, 71, 14, "Display", ph("Name"), "Name"),
    m.rect(7, 31, 20, 0.5, "Accent", "Rule"),
    m.text(7, 34, 71, 6, "Subhead", ph("Title"), "Title"),
  ];
  const back = [
    m.text(7, 10, 71, 30, "Contact", contact(lang), "Contact"),
    m.rect(7, 42, 20, 0.5, "Accent", "Rule"),
    m.text(7, 44, 71, 5, "Small", ph("Company"), "Company"),
  ];
  return { ...b, pages: [
    { name: "Front", w: W, h: H, frames: front },
    { name: "Back", w: W, h: H, frames: back }] };
}

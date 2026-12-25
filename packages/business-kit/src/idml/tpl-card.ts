// Two business cards, one per pattern family. BC1's card library is
// not in this branch, so the families are named here by structure:
// "band" (a colour band and a mark block) and "type-led" (set type on
// plain stock, one rule). The library can map its patterns to these.
import type { Lang } from "../types";
import { CARD_SAFE } from "../print";
import type { Template } from "./model";
import { base, lab, maker, ph } from "./tpl-common";

const [W, H] = [90, 50];
const NOTE = "Fonts by name only. Placeholders are in square brackets.";

/** A card keeps 6 mm inside the trim, not the 5 mm of other items. */
const cardBase = (...a: Parameters<typeof base>) =>
  ({ ...base(...a), safe: CARD_SAFE });

function contact(lang: Lang): string {
  return [lab("phone", lang), lab("email", lang), lab("web", lang)]
    .map((l) => `${l}: ${ph("…")}`).join("\n");
}

export function cardBand(lang: Lang): Template {
  const b = cardBase("card-band", "Business card, band", lang, [W, H],
    false, NOTE);
  const m = maker(b.rtl, W);
  const front = [
    m.rect(-3, -3, 96, 17, "Primary", "Colour band"),
    m.rect(7, 6, 14, 13, "Light", "Mark block"),
    m.text(7, 21, 76, 8, "Heading", ph("Name"), "Name"),
    m.text(7, 30, 76, 6, "Subhead", ph("Title"), "Title"),
  ];
  const back = [
    m.rect(-3, 44, 96, 9, "Accent", "Foot band"),
    m.text(7, 7, 60, 26, "Contact", contact(lang), "Contact"),
    m.text(7, 36, 76, 6, "Small", lab("address", lang) + ": " + ph("…"),
      "Address"),
  ];
  return { ...b, pages: [
    { name: "Front", w: W, h: H, frames: front },
    { name: "Back", w: W, h: H, frames: back }] };
}

export function cardType(lang: Lang): Template {
  const b = cardBase("card-type", "Business card, type-led", lang, [W, H],
    false, NOTE);
  const m = maker(b.rtl, W);
  const front = [
    m.text(7, 12, 76, 14, "Display", ph("Name"), "Name"),
    m.rect(7, 28, 20, 0.5, "Accent", "Rule"),
    m.text(7, 31, 76, 6, "Subhead", ph("Title"), "Title"),
  ];
  const back = [
    m.text(7, 8, 76, 24, "Contact", contact(lang), "Contact"),
    m.rect(7, 35, 20, 0.5, "Accent", "Rule"),
    m.text(7, 37, 76, 5, "Small", ph("Company"), "Company"),
  ];
  return { ...b, pages: [
    { name: "Front", w: W, h: H, frames: front },
    { name: "Back", w: W, h: H, frames: back }] };
}

import { arabicLines } from "../labels";
import type { Lang } from "../types";
import type { Template } from "./model";
import { cardBand, cardType } from "./tpl-card";
import { stylesFor } from "./tpl-common";
import { letterhead, profileA4, triFold } from "./tpl-sheets";

export type { Template } from "./model";
export { writeIdml, MIMETYPE } from "./writer";
export { templatePages, templatePdf } from "./pdf";
export { PANELS } from "./tpl-sheets";

export const TEMPLATE_IDS = ["card-band", "card-type", "tri-fold",
  "profile-a4", "letterhead"] as const;
export type TemplateId = (typeof TEMPLATE_IDS)[number];

const MAKERS: Record<TemplateId, (l: Lang) => Template> = {
  "card-band": cardBand, "card-type": cardType, "tri-fold": triFold,
  "profile-a4": profileA4, letterhead };

/** One client's layout: in their own font family, never a house or a
 * stock one (4tj). */
export const template = (id: TemplateId, lang: Lang, family: string):
  Template => ({ ...MAKERS[id](lang), styles: stylesFor(lang, family) });

export const allTemplates = (fonts: Record<Lang, string>): Template[] =>
  TEMPLATE_IDS.flatMap((id) => (["en", "ar"] as Lang[]).map((l) =>
    template(id, l, fonts[l])));

/** Arabic text a template carries, marked for the 4cx check. */
export const templateArabic = (t: Template) => arabicLines(
  t.pages.flatMap((p) => p.frames.flatMap((f) =>
    f.kind === "text" ? f.text.split("\n") : [])), "label");

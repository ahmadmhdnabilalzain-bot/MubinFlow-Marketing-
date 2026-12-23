// The form block: plain HTML for a built site, one block per language.
// Arabic is right to left. A trap field hidden from people, a form id,
// a submission id and the times are filled by the site runtime's
// `site-form` block: the form carries no script of its own, so the
// page's one-script rule and its CSP hold. Classes only.
import { clientLine, shownLang } from "../../../org/client-arabic/lines";
import { consentLine } from "./consent";
import { notice } from "./notices";
import type { FormSpec, Lang } from "./spec";

const KEYS = ["name", "email", "phone", "message", "send",
  "trap"] as const;
const WORDS = Object.fromEntries((["en", "ar"] as const).map((l) =>
  [l, Object.fromEntries(KEYS.map((k) =>
    [k, clientLine(`site-forms.${k}`)[l]]))])) as
  Record<Lang, Record<typeof KEYS[number], string>>;

export const esc = (s: string): string => s.replace(/[&<>"']/g,
  (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;",
    "'": "&#39;" })[c] as string);

type Row = { name: string; type: string; auto: string; ask: string };

function row(spec: FormSpec, lang: Lang, r: Row): string {
  if (r.ask === "off") return "";
  const id = `${spec.id}-${lang}-${r.name}`;
  const req = r.ask === "required" ? " required" : "";
  const tag = r.name === "message"
    ? `<textarea id="${id}" name="message" rows="5" maxlength="2000"`
      + `${req}></textarea>`
    : `<input id="${id}" name="${r.name}" type="${r.type}" `
      + `autocomplete="${r.auto}" maxlength="254"${req}>`;
  return `<div class="mf-row"><label for="${id}">`
    + `${esc(WORDS[lang][r.name as "name"])}</label>${tag}</div>`;
}

const hidden = (n: string, v = "") =>
  `<input type="hidden" name="${n}" value="${esc(v)}">`;

/** The consent line with the direction of the words it holds: a page
 * may bring its own Arabic while the block's words are still English. */
function consentSpan(spec: FormSpec, lang: Lang): string {
  const line = consentLine(spec, lang);
  const ar = /[\u0600-\u06FF]/.test(line);
  return `<span lang="${ar ? "ar" : "en"}" dir="${ar ? "rtl" : "ltr"}">`
    + `${esc(line)}</span>`;
}

/** What the runtime shows once a send has ended. */
const resultWords = (lang: Lang): string =>
  `data-sent="${esc(notice("received", lang))}" `
  + `data-failed="${esc(notice("held", lang))}" `
  + `data-card="${esc(notice("card", lang))}"`;

/** The block for one language of a form. */
export function renderBlock(spec: FormSpec, lang: Lang): string {
  const w = WORDS[lang];
  const rows: Row[] = [
    { name: "name", type: "text", auto: "name", ask: "required" },
    { name: "email", type: "email", auto: "email", ask: "required" },
    { name: "phone", type: "tel", auto: "tel", ask: spec.phone },
    { name: "message", type: "text", auto: "off", ask: spec.message }];
  const id = `${spec.id}-${lang}`;
  // the words read Arabic only once gated (4me); lang and dir follow
  const said = shownLang(lang, "site-forms.send");
  return `<form class="mf-form" id="${id}" method="post" `
    + `action="${esc(spec.action)}" data-form="${spec.id}" lang="${said}"`
    + ` dir="${said === "ar" ? "rtl" : "ltr"}" ${resultWords(lang)}>`
    + '<p class="mf-notice" role="status" aria-live="polite" hidden></p>'
    + rows.map((r) => row(spec, lang, r)).join("")
    + '<div class="mf-trap" aria-hidden="true" style="position:absolute;'
    + 'inset-inline-start:0;width:1px;height:1px;overflow:hidden;'
    + 'clip-path:inset(50%);white-space:nowrap"><label>'
    + `${esc(w.trap)}<input name="website" tabindex="-1" `
    + 'autocomplete="off"></label></div>'
    + hidden("formId", spec.id) + hidden("lang", lang)
    + hidden("submissionId") + hidden("openedAt") + hidden("consentAt")
    + `<label class="mf-consent" for="${id}-consent">`
    + `<input id="${id}-consent" type="checkbox" name="consent" `
    + `value="yes" required> ${consentSpan(spec, lang)}`
    + `</label><button type="submit">${esc(w.send)}</button>`
    + "</form>";
}

/** One block for each language the form speaks. */
export const renderBlocks = (spec: FormSpec): Record<string, string> =>
  Object.fromEntries(spec.languages.map((l) => [l, renderBlock(spec, l)]));

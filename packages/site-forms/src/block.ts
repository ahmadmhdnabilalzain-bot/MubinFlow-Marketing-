// The form block: plain HTML for a built site, one block per language.
// Arabic is right to left. A trap field hidden from people, a form id,
// a submission id and the times are filled by the small script at the
// foot of the block. Nothing here is styled or judged: classes only.
import { clientLine, shownLang } from "../../../org/client-arabic/lines";
import { consentLine } from "./consent";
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

/** Fills the ids and times; the consent time is set when it is ticked. */
export const FORM_SCRIPT = "(function(f){"
  + "var r=function(){return window.crypto&&crypto.randomUUID"
  + "?crypto.randomUUID():'f'+Date.now().toString(16)+Math.random()"
  + ".toString(16).slice(2,10)};"
  + "f.submissionId.value=r();f.openedAt.value=Date.now();"
  + "f.consent.addEventListener('change',function(){"
  + "f.consentAt.value=f.consent.checked?Date.now():''})"
  + "})(document.currentScript.parentNode)";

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
    + ` dir="${said === "ar" ? "rtl" : "ltr"}">`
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
    + `value="yes" required> <span>${esc(consentLine(spec, lang))}`
    + `</span></label><button type="submit">${esc(w.send)}</button>`
    + `<script>${FORM_SCRIPT}</script></form>`;
}

/** One block for each language the form speaks. */
export const renderBlocks = (spec: FormSpec): Record<string, string> =>
  Object.fromEntries(spec.languages.map((l) => [l, renderBlock(spec, l)]));

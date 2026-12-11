import { PHONE } from "./content-core";
import { SERVICES } from "./content-data";
import { ADD_EMAIL, CHOOSE, ERRORS, HINTS, LABELS, SLOTS, STATES,
  type ClientMessages, type FieldId } from "./content-form";
import { BOOK_PAGE } from "./content-pages";
import { t, type Bi, type Lang } from "./i18n";

const err = (id: FieldId, lang: Lang) =>
  `<p class="err" id="e-${id}" hidden>${t(ERRORS[id], lang)}</p>`;

function field(id: FieldId, lang: Lang, control: string): string {
  const hint = HINTS[id];
  const h = hint ? `<span class="hint" id="h-${id}">${t(hint, lang)}
</span>` : "";
  return `<div class="field" data-field="${id}"><div class="lh">
<label for="f-${id}">${t(LABELS[id], lang)}</label>${h}</div>${control}
${err(id, lang)}</div>`;
}

const attrs = (id: FieldId, extra = ""): string =>
  `id="f-${id}" name="${id}" aria-describedby="e-${id}"${extra}`;

function slots(lang: Lang): string {
  const radios = SLOTS.map((s, i) => `<label class="chip">
<input type="radio" name="slot" value="${s.id}"${i === 0 ? ' id="f-slot"'
    : ""} aria-describedby="e-slot"><span>${t(s.label, lang)}</span>
</label>`).join("");
  return `<fieldset class="field" data-field="slot">
<legend>${t(LABELS.slot, lang)}</legend><div class="chips">${radios}
</div>${err("slot", lang)}</fieldset>`;
}

function options(lang: Lang): string {
  return `<option value="">${t(CHOOSE, lang)}</option>` + SERVICES.map(
    (s) => `<option value="${s.id}">${t(s.name, lang)}</option>`).join("");
}

function result(lang: Lang): string {
  const S = STATES;
  const box = (id: string, title: Bi, text: Bi, extra: string) =>
    `<div class="state state--${id}" id="s-${id}" hidden tabindex="-1">
<h2>${t(title, lang)}</h2><p>${t(text, lang)}</p>${extra}</div>`;
  return box("ok", S.okTitle, S.okText, `<p class="ref">${t(S.ref, lang)}:
<strong id="ref" dir="ltr"></strong></p><button type="button"
 class="btn btn--ghost" id="again">${t(S.again, lang)}</button>`)
    + box("fail", S.failTitle, S.failText, `<button type="button"
 class="btn btn--ghost" id="retry">${t(S.retry, lang)}</button>`);
}

export function messages(lang: Lang): ClientMessages {
  const errors: Record<string, string> = {};
  for (const k of Object.keys(ERRORS) as FieldId[]) {
    errors[k] = t(ERRORS[k], lang);
  }
  const states: Record<string, string> = {};
  for (const [k, v] of Object.entries(STATES)) states[k] = t(v, lang);
  return { errors, states };
}

export function book(lang: Lang): string {
  const P = BOOK_PAGE;
  return `<section class="bookhead"><div class="wrap">
<h1>${t(P.title, lang)}</h1><p class="lead">${t(P.lead, lang)}</p>
</div></section><section class="bookbody"><div class="wrap">
<form id="book" novalidate data-lang="${lang}">
<p class="err summary" id="summary" role="alert" hidden></p>
${field("name", lang, `<input ${attrs("name",
    ' type="text" autocomplete="name"')}>`)}
${field("mobile", lang, `<input ${attrs("mobile",
    ' type="tel" inputmode="tel" autocomplete="tel" dir="ltr"')}>`)}
${field("service", lang, `<select ${attrs("service")}>${options(lang)}
</select>`)}
${field("day", lang, `<input ${attrs("day", ' type="date"')}>`)}
${slots(lang)}
<details class="opt" id="opt"><summary>${t(ADD_EMAIL, lang)}</summary>
${field("email", lang, `<input ${attrs("email",
    ' type="email" autocomplete="email" dir="ltr"')}>`)}</details>
<div class="field field--check" data-field="consent">
<label class="check"><input type="checkbox" ${attrs("consent")}>
<span>${t(LABELS.consent, lang)}</span></label>${err("consent", lang)}
</div>
<button class="btn btn--primary" data-action="primary" type="submit"
 id="submit">${t(STATES.submit, lang)}</button>
<p class="live" id="live" role="status" aria-live="polite"></p>
</form>${result(lang)}
<p class="alt">${t(P.call, lang)}
<a href="tel:${PHONE.replace(/\s/g, "")}" dir="ltr">${PHONE}</a></p>
<p class="alt">${t(P.demo, lang)}</p></div></section>`;
}

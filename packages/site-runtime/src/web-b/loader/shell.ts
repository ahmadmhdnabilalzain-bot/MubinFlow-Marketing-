// The visible part of the wait: a thin strip along the foot of the
// screen with a bar, a percentage and a skip button. It never covers
// the page (the content is already in the HTML and can be read), so
// there is no curtain to wait behind.
import { clientLine, shownLang }
  from "../../../../../org/client-arabic/lines";

export type Lang = "en" | "ar";
export type Form = "full" | "phone" | "still";

export interface Words { busy: string; skip: string; done: string }
const pick = (l: Lang): Words => ({
  busy: clientLine("site-words.loader-busy")[l],
  skip: clientLine("site-words.loader-skip")[l],
  done: clientLine("site-words.loader-done")[l] });
const WORDS: Record<Lang, Words> = { en: pick("en"), ar: pick("ar") };
export const words = (lang: Lang): Words => WORDS[lang];

export function percentText(share: number, lang: Lang,
  arabicDigits = false): string {
  const n = Math.round(Math.min(1, Math.max(0, share)) * 100);
  const tag = lang === "ar" ? `ar-AE-u-nu-${arabicDigits ? "arab" : "latn"}` :
    "en-AE";
  const sign = lang === "ar" && arabicDigits
    ? clientLine("site-words.percent-arabic").ar : "%";
  return new Intl.NumberFormat(tag).format(n) + sign;
}

const STYLE_ID = "mf-loader-style";
export const shellCss = (form: Form): string => `
.mf-loader{position:fixed;inset-inline:0;bottom:0;z-index:2147483000;
display:flex;align-items:center;gap:12px;box-sizing:border-box;
padding:${form === "phone" ? "8px 12px" : "10px 24px"};
background:var(--mf-loader-bg,#10141c);color:var(--mf-loader-fg,#f3f1ec);
font:500 ${form === "phone" ? 12 : 13}px/1.2 system-ui,sans-serif}
.mf-loader__track{flex:1;height:3px;background:rgba(255,255,255,.22);
overflow:hidden}
.mf-loader__fill{display:block;height:100%;width:100%;
background:var(--mf-loader-bar,#c9a24b);transform:scaleX(0)}
.mf-loader[data-form=full] .mf-loader__fill{transition:transform .16s linear}
.mf-loader[data-form=full][data-closing]{opacity:0;transition:opacity .2s}
.mf-loader__pct{min-width:4ch;text-align:end;font-variant-numeric:tabular-nums}
.mf-loader__skip{all:unset;cursor:pointer;padding:6px 10px;
border:1px solid currentColor;border-radius:4px}
.mf-loader__skip:focus-visible{outline:2px solid currentColor;
outline-offset:2px}`;

export interface Shell {
  el: HTMLElement; update(share: number): void;
  close(finalShare: number): void;
}
export interface ShellOptions {
  form: Form; lang: Lang; onSkip(): void; arabicDigits?: boolean | undefined;
}

export function mountShell(host: HTMLElement, o: ShellOptions): Shell {
  // the words read Arabic only once gated (4me); lang and dir follow
  const lang = shownLang(o.lang, "site-words.loader-busy");
  const doc = host.ownerDocument, w = words(lang), rtl = lang === "ar";
  if (!doc.getElementById(STYLE_ID)) {
    const st = doc.createElement("style");
    st.id = STYLE_ID; st.textContent = shellCss(o.form);
    doc.head.appendChild(st);
  }
  const el = doc.createElement("div");
  el.className = "mf-loader"; el.dataset["form"] = o.form;
  el.dir = rtl ? "rtl" : "ltr"; el.lang = lang;
  el.setAttribute("role", "progressbar");
  el.setAttribute("aria-label", w.busy);
  el.setAttribute("aria-valuemin", "0");
  el.setAttribute("aria-valuemax", "100");
  el.innerHTML = '<span class="mf-loader__track"><span class=' +
    '"mf-loader__fill"></span></span><span class="mf-loader__pct"></span>' +
    '<button type="button" class="mf-loader__skip"></button>';
  const fill = el.querySelector<HTMLElement>(".mf-loader__fill")!;
  const pct = el.querySelector<HTMLElement>(".mf-loader__pct")!;
  const btn = el.querySelector<HTMLButtonElement>(".mf-loader__skip")!;
  fill.style.transformOrigin = rtl ? "right" : "left";
  btn.textContent = w.skip; btn.addEventListener("click", o.onSkip);
  const update = (share: number) => {
    const s = Math.min(1, Math.max(0, share));
    fill.style.transform = `scaleX(${s})`;
    pct.textContent = percentText(s, lang, o.arabicDigits);
    el.setAttribute("aria-valuenow", String(Math.round(s * 100)));
  };
  update(0); host.appendChild(el);
  const close = (finalShare: number) => {
    update(finalShare); el.setAttribute("aria-label", w.done);
    if (o.form !== "full") { el.remove(); return; }
    el.dataset["closing"] = "";
    setTimeout(() => el.remove(), 220);
  };
  return { el, update, close };
}

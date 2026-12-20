/* Arabic first. One language per page: no English on an Arabic page
   except the "English" switch itself. */
import { AR_A } from "./i18n-ar-a.js";
import { AR_B } from "./i18n-ar-b.js";
import { AR_C } from "./i18n-ar-c.js";
import { EN_A } from "./i18n-en-a.js";
import { EN_B } from "./i18n-en-b.js";
import { EN_C } from "./i18n-en-c.js";

const DICT = {
  ar: { ...AR_A, ...AR_B, ...AR_C },
  en: { ...EN_A, ...EN_B, ...EN_C },
};
let lang = "ar";
try {
  lang = localStorage.getItem("mf2-lang") || "ar";
} catch (e) {
  /* */
}
const q = new URLSearchParams(location.search).get("lang");
if (q === "ar" || q === "en") lang = q;

export function getLang() {
  return lang;
}
export function setLang(l) {
  lang = l;
  try {
    localStorage.setItem("mf2-lang", l);
  } catch (e) {
    /* */
  }
  document.documentElement.lang = l;
  document.documentElement.dir = l === "ar" ? "rtl" : "ltr";
}
export function t(k) {
  const v = DICT[lang][k];
  if (v === undefined) {
    console.warn("missing", lang, k);
    return k;
  }
  return v;
}
export function keys(l) {
  return Object.keys(DICT[l]);
}
setLang(lang);

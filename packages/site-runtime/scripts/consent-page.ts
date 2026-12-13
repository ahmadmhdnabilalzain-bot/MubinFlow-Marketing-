// Demo page for the consent banner, in English and Arabic.
// ARABIC: demo text for layout only, pending the attested-usage check.
import { makeTokens, tokensCss } from "../src/tokens";

const COPY = {
  en: { dir: "ltr", title: "Consent demo", prefs: "Cookie choices",
    other: "/consent.ar.html" },
  ar: { dir: "rtl", title: "عرض الموافقة", prefs: "خيارات ملفات الارتباط",
    other: "/consent.en.html" },
} as const;

export function consentPage(lang: "en" | "ar"): string {
  const c = COPY[lang];
  const t = makeTokens({ primary: "#1F4FB5", secondary: "#0E6B5C",
    accent: "#F2B134" });
  return `<!doctype html>
<html lang="${lang}" dir="${c.dir}">
<head><meta charset="utf-8"><title>${c.title}</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="/cookieconsent.css">
<style>${tokensCss(t)}
body{margin:0;background:var(--c-bg);color:var(--c-text);
font:var(--text-m)/1.6 system-ui,sans-serif;padding:var(--space-5)}</style>
</head><body>
<h1>${c.title}</h1>
<p><button id="prefs" type="button">${c.prefs}</button></p>
<script type="text/plain" data-consent="analytics">
window.__tag = (window.__tag || 0) + 1;</script>
<script type="text/plain" data-consent="marketing">
window.__ads = (window.__ads || 0) + 1;</script>
<script type="module" src="/consent.js"></script>
</body></html>`;
}
export const consentPages = {
  "consent.en.html": consentPage("en"), "consent.ar.html": consentPage("ar"),
};

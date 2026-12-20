import { esc } from "./util.js";
import { seo } from "./seo.js";

const ORIGIN = "https://mubinflow.ae";

export function head(t) {
  const sfx = t.lang === "ar" ? "-ar" : "";
  const self = t.lang === "ar" ? "/ar/" : "/en/";
  const alt = t.lang === "ar" ? "/en/" : "/ar/";
  return `<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(t.meta.title)}</title>
<meta name="description" content="${esc(t.meta.description)}">
<meta name="theme-color" content="#10151c">
<link rel="canonical" href="${ORIGIN}${self}">
<link rel="alternate" hreflang="${t.lang}" href="${ORIGIN}${self}">
<link rel="alternate" hreflang="${t.lang === "ar" ? "en" : "ar"}"
  href="${ORIGIN}${alt}">
<link rel="alternate" hreflang="x-default" href="${ORIGIN}/en/">
${seo(t)}
<link rel="icon" href="/brand/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/brand/app-icon-180.png">
<link rel="preload" as="image"
  href="/posters/mubinflow-products-hall-wide${sfx}.webp"
  media="(min-width: 700px)" fetchpriority="high">
<link rel="preload" as="image"
  href="/posters/mubinflow-products-hall-tall${sfx}.webp"
  media="(max-width: 699px)" fetchpriority="high">
<script>
document.documentElement.classList.add("js");
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  document.documentElement.classList.add("live");
}
</script>
<script type="module" src="/src/js/main.js"></script>
</head>`;
}

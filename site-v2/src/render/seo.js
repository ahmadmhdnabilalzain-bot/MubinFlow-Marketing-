// Search and answer-engine markup of a page (LEDGER 4tc): OpenGraph and
// Twitter tags and JSON-LD, all from facts already on the page or in
// source.js. Nothing is invented: no founder, founding date, phone or
// price appears because none has been given (open gaps, see
// docs/verification/w-g3-seo-geo.txt).
import { esc } from "./util.js";
import { SOURCE } from "../content/source.js";

const ORIGIN = "https://mubinflow.ae";
const ID = { org: `${ORIGIN}/#organization`, site: `${ORIGIN}/#website`,
  brand: `${ORIGIN}/#brand` };

// Spaces inside the JSON become \u0020 so that the line wrapper, which
// breaks lines at spaces, can never cut a string in the middle.
const ld = (graph) => `<script type="application/ld+json">${
  JSON.stringify({ "@context": "https://schema.org", "@graph": graph })
    .replace(/</g, "\\u003c").replace(/ /g, "\\u0020")}</script>`;

function nodes(t, url) {
  const p = t.sectors ? t.company.plate : SOURCE.en.plate;
  const out = [
    { "@type": "Organization", "@id": ID.org, name: p.name,
      url: "https://quotesdone-technologies.com",
      logo: `${ORIGIN}/brand/app-icon-180.png`, areaServed: "AE",
      address: { "@type": "PostalAddress", addressLocality: "Dubai",
        addressCountry: "AE" },
      brand: { "@id": ID.brand },
      sameAs: SOURCE.social.map((s) => s.url) },
    { "@type": "Brand", "@id": ID.brand, name: "MubinFlow",
      logo: `${ORIGIN}/brand/app-icon-180.png` },
    { "@type": "WebSite", "@id": ID.site, name: "MubinFlow",
      url: `${ORIGIN}/`, inLanguage: ["en", "ar"],
      publisher: { "@id": ID.org } },
    { "@type": "WebPage", "@id": `${url}#webpage`, url,
      name: t.meta.title, description: t.meta.description,
      inLanguage: t.lang, isPartOf: { "@id": ID.site },
      publisher: { "@id": ID.org } },
  ];
  if (t.faq?.items?.length) out.push({ "@type": "FAQPage",
    "@id": `${url}#faq`, inLanguage: t.lang, isPartOf: { "@id": ID.site },
    mainEntity: t.faq.items.map(([q, a]) => ({ "@type": "Question",
      name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });
  return out;
}

export function seo(t) {
  const url = `${ORIGIN}${t.lang === "ar" ? "/ar/" : "/en/"}`;
  const sfx = t.lang === "ar" ? "-ar" : "";
  const img = `${ORIGIN}/posters/mubinflow-products-hall-wide${sfx}.webp`;
  const loc = t.lang === "ar" ? "ar_AE" : "en_AE";
  const m = [["og:type", "website"], ["og:site_name", "MubinFlow"],
    ["og:locale", loc], ["og:url", url], ["og:title", t.meta.title],
    ["og:description", t.meta.description], ["og:image", img],
    ["og:image:alt", t.hero.still]]
    .map(([k, v]) => `<meta property="${k}" content="${esc(v)}">`);
  const x = [["twitter:card", "summary_large_image"],
    ["twitter:title", t.meta.title],
    ["twitter:description", t.meta.description],
    ["twitter:image", img]]
    .map(([k, v]) => `<meta name="${k}" content="${esc(v)}">`);
  return [...m, ...x, ld(nodes(t, url))].join("\n");
}

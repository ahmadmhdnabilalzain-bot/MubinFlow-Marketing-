// Social tags and structured data, from facts in the client source only.
import { SOURCE } from "../src/source.js";

const q = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;");

export function socialMeta(lang, c, url) {
  const loc = (l) => (l === "ar" ? "ar_AE" : "en_AE");
  const other = lang === "en" ? "ar" : "en";
  return `<meta property="og:type" content="website">
<meta property="og:site_name" content="MubinFlow">
<meta property="og:title" content="${q(c.title)}">
<meta property="og:description" content="${q(c.description)}">
<meta property="og:url" content="${url(lang)}">
<meta property="og:locale" content="${loc(lang)}">
<meta property="og:locale:alternate" content="${loc(other)}">
<meta property="og:image" content="https://mubinflow.ae/hero/og-${lang}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${q(c.shotAlt)}">
<meta name="twitter:card" content="summary_large_image">`;
}

export function jsonLd(url) {
  const co = SOURCE.en.plate;
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", name: co.name,
        address: { "@type": "PostalAddress", addressLocality: "Dubai",
          addressCountry: "AE" },
        sameAs: SOURCE.social.map((a) => a.url) },
      { "@type": "WebSite", name: "MubinFlow", url: url("en") },
    ],
  };
  return `<script type="application/ld+json">${JSON.stringify(data, null, 1)}`
    + "</script>";
}

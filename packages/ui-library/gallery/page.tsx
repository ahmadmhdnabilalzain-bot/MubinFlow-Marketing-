// The gallery page: every component, in the language, mode and theme
// the address asks for (?lang=ar&mode=dark&only=tabs).
import { useEffect } from "react";
import { createRoot } from "react-dom/client";
import { MARKETING_SPECS, MARKETING_UI_FAMILIES, MarketingProvider,
  SAMPLE_AR, SAMPLE_EN, type MarketingLang, type MarketingMode,
} from "../src";
import { marketingAudit } from "../src/audit";

const q = new URLSearchParams(location.search);
const lang: MarketingLang = q.get("lang") === "ar" ? "ar" : "en";
const mode = (["light", "dark", "auto"].includes(q.get("mode") ?? "")
  ? q.get("mode") : "light") as MarketingMode;
const only = q.get("only");
const family = q.get("family");
const ids = family ? MARKETING_UI_FAMILIES[family] : undefined;
const sample = lang === "ar" ? SAMPLE_AR : SAMPLE_EN;
document.documentElement.lang = lang;
document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";

/** Paints the page behind the components the colour of their ground. */
function Ground() {
  useEffect(() => {
    document.body.style.background = getComputedStyle(
      document.querySelector(".mf-root")!).backgroundColor;
  }, []);
  return null;
}

const specs = MARKETING_SPECS.filter((s) => (!only || s.id === only)
  && (!ids || ids.includes(s.id)));
createRoot(document.getElementById("app")!).render(
  <MarketingProvider lang={lang} mode={mode}>
    <Ground />
    <main id="main" className="mf-gallery-page">
      {specs.map((s) => (
        <section key={s.id} data-spec={s.id} className="gal-item">
          {only || family ? null : (
            <p className="gal-label">{s.family} / {s.name}</p>)}
          <div data-sample>{s.sample(sample, lang)}</div>
        </section>
      ))}
    </main>
  </MarketingProvider>,
);
Object.assign(window, { marketingAudit });

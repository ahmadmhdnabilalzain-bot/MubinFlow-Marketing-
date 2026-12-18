// The gallery page: every component, in the language, mode and theme
// the address asks for (?lang=ar&mode=dark&only=tabs).
import { useEffect } from "react";
import { createRoot } from "react-dom/client";
import { MARKETING_SPECS, MARKETING_UI_FAMILIES, MarketingArt,
  MarketingButton, MarketingIcon, MarketingProvider, SAMPLE_AR, SAMPLE_EN,
  parseProps, type MarketingLang, type MarketingMode } from "../src";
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

const FAMILY_TEXT: Record<string, [string, string]> = {
  "actions-inputs": ["Actions and inputs", "Calls to action, forms and "
    + "fields: buttons, inputs, choices and the messages around them."],
  "navigation": ["Navigation", "Headers, tabs, breadcrumbs, language "
    + "and page controls, and the footers that close a page."],
  "cards-lists": ["Cards and lists", "Cards for services, people, "
    + "articles, products, cases and places; features as grids, bento, "
    + "rows and lists."],
  "proof": ["Proof", "Testimonials, logo walls, badges and trust "
    + "signals that show who already relies on the business."],
  "overlays": ["Overlays and disclosure", "A modal dialog, accordions "
    + "and a cookie notice: content that appears when asked for."],
  "data-display": ["Data display", "Numbers, meters, countdowns, "
    + "timelines, steps and galleries."],
  "pricing": ["Pricing", "Plans for a set period, a comparison table "
    + "and a package builder. Prices are amounts for a stated period."],
  "hero": ["Heroes", "The first screen of a page: centred, split with "
    + "a picture, or beside a short sign-up."],
};

/** The open state of the modal, drawn in place (a real dialog would
 * cover the page): the same parts and classes, for the picture only. */
function OpenModal() {
  return (
    <div className="mf-dialog" aria-hidden="true">
      <div className="mf-dialog-body">
        <div className="mf-dialog-bar">
          <h2 className="mf-h">{sample.ui.modalTitle}</h2>
          <span className="mf-icon-btn"><MarketingIcon name="close" /></span>
        </div>
        <p>{sample.ui.modalText}</p>
        <div className="mf-actions">
          <MarketingButton href="#" label={sample.ui.modalOpen}
            variant="primary" /></div>
      </div>
    </div>
  );
}

/** How to use it: the import and the call with the required props, and
 * every prop with its type, from the same spec the docs are made from. */
function Usage(p: { s: (typeof specs)[number] }) {
  const props = parseProps(p.s);
  const need = props.filter((x) => x.required);
  const call = `<${p.s.name}\n${need.map((x) => `  ${x.name}={${x.type
    .includes("[]") ? "[…]" : x.type === "string" ? '"…"' : "…"}}`)
    .join("\n")}\n/>`;
  return (
    <div className="gal-usage" dir="ltr" lang="en">
      <pre className="gal-code"><code>{`import { ${p.s.name} } from `
        + `"@payroll/marketing-ui-library";\n\n${call}`}</code></pre>
      <table className="gal-props"><thead><tr><th>Prop</th><th>Type</th>
        <th>What it does</th></tr></thead><tbody>
        {props.map((x) => (
          <tr key={x.name}><td><code>{x.name}{x.required ? "*" : ""}</code>
          </td><td><code>{x.type}</code></td><td>{x.doc}</td></tr>))}
      </tbody></table>
    </div>
  );
}

/** One component in a frame with its name and what it is for. */
function Specimen(p: { s: (typeof specs)[number] }) {
  return (
    <section data-spec={p.s.id} className="gal-spec">
      <header className="gal-spec-head" dir="ltr" lang="en">
        <h2>{p.s.name.replace(/^Marketing/, "").replace(/([a-z])([A-Z])/g,
          "$1 $2")}</h2>
        <p>{p.s.summary}</p>
      </header>
      <div className="gal-frame"><div data-sample>
        {p.s.sample(sample, lang)}
        {p.s.id === "modal" ? <OpenModal /> : null}</div></div>
      <Usage s={p.s} />
    </section>
  );
}

function Showcase() {
  const [title, lede] = FAMILY_TEXT[family!] ?? [family!, ""];
  return (
    <main id="main" className="mf-gallery-page gal-showcase">
      <header className="gal-head" dir="ltr" lang="en">
        <div className="gal-cover"><MarketingArt seed={[...family!].reduce(
          (n, c) => n + c.charCodeAt(0), 0)} /></div>
        <div className="gal-head-text">
          <p className="gal-kicker">Component library · {specs.length}</p>
          <h1>{title}</h1><p>{lede}</p>
        </div>
      </header>
      {specs.map((s) => <Specimen key={s.id} s={s} />)}
    </main>
  );
}
createRoot(document.getElementById("app")!).render(
  <MarketingProvider lang={lang} mode={mode}>
    <Ground />
    {family ? <Showcase /> : (
    <main id="main" className="mf-gallery-page">
      {specs.map((s) => (
        <section key={s.id} data-spec={s.id} className="gal-item">
          {only || family ? null : (
            <p className="gal-label">{s.family} / {s.name}</p>)}
          <div data-sample>{s.sample(sample, lang)}</div>
        </section>
      ))}
    </main>)}
  </MarketingProvider>,
);
Object.assign(window, { marketingAudit });

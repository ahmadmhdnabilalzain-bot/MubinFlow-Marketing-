// The index views as the shared checks see them: one section, the page
// in the language and mode asked for.
import { createRoot } from "react-dom/client";
import { MarketingProvider } from "../../context";
import { marketingAudit } from "../../audit";
import { CSS_INDEX_VIEWS } from "./css";
import { SAMPLE_ITEMS } from "./sample";
import { IndexViews } from "./view";

const q = new URLSearchParams(location.search);
const lang = q.get("lang") === "ar" ? "ar" : "en";
const mode = q.get("mode") === "dark" ? "dark" : "light";
createRoot(document.getElementById("app")!).render(
  <MarketingProvider lang={lang} mode={mode}>
    <style dangerouslySetInnerHTML={{ __html: CSS_INDEX_VIEWS }} />
    <main style={{ padding: "1rem" }}>
      <section data-spec="index-views">
        <div data-sample><IndexViews items={SAMPLE_ITEMS[lang]} /></div>
      </section>
    </main>
  </MarketingProvider>);
Object.assign(window, { marketingAudit });

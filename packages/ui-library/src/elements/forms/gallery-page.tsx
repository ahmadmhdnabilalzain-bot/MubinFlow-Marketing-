// The element gallery page the checks open in Chromium: every form
// element, in one language, light or dark, with the audit exposed.
import { createRoot } from "react-dom/client";
import { MarketingProvider } from "../../context";
import { marketingAudit } from "../../audit";
import { FORM_ELEMENTS } from "./index";
import { CSS_EL_CONTROLS, CSS_EL_INPUTS, CSS_EL_LOADERS } from "./index";

const q = new URLSearchParams(location.search);
const lang = q.get("lang") === "ar" ? "ar" : "en";
const mode = q.get("mode") === "dark" ? "dark" : "light";
const css = CSS_EL_INPUTS + CSS_EL_CONTROLS + CSS_EL_LOADERS;

function Page() {
  return (
    <MarketingProvider lang={lang} mode={mode}>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <main style={{ display: "grid", gap: "1rem", padding: "1rem",
        gridTemplateColumns: "minmax(0, 1fr)" }}>
        {FORM_ELEMENTS.map((s) => (
          <section key={s.id} data-spec={s.id}>
            <div data-sample>{s.sample(lang)}</div>
          </section>
        ))}
      </main>
    </MarketingProvider>
  );
}

createRoot(document.getElementById("app")!).render(<Page />);
Object.assign(window, { marketingAudit });

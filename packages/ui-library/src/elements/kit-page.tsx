// The gallery page every gap-lib unit opens in Chromium: its elements,
// one language, light or dark, with the audit exposed on the window.
import { createRoot } from "react-dom/client";
import { MarketingProvider } from "../context";
import { marketingAudit } from "../audit";
import type { KitSpec } from "./kit";

export function mountKit(specs: KitSpec[], css: string): void {
  const q = new URLSearchParams(location.search);
  const lang = q.get("lang") === "ar" ? "ar" : "en";
  const mode = q.get("mode") === "dark" ? "dark" : "light";
  createRoot(document.getElementById("app")!).render(
    <MarketingProvider lang={lang} mode={mode}>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <main style={{ display: "grid", gap: "1rem", padding: "1rem",
        gridTemplateColumns: "minmax(0, 1fr)" }}>
        {specs.map((s) => (
          <section key={s.id} data-spec={s.id}>
            <div data-sample>{s.sample(lang)}</div>
          </section>
        ))}
      </main>
    </MarketingProvider>);
  Object.assign(window, { marketingAudit });
}

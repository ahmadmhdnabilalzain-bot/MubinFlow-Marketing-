// style-system: the mount wears one of the library's style systems:
// its tokens (colour, type, spacing, motion, icon stroke) are set on
// the mount, so every word inside takes them. Nothing to load.
import { marketingStyleVars } from "@src/ui-library/src/style-systems";
import type { Adapter } from "../core";

export const styleSystem: Adapter = (host, p) => {
  const vars = marketingStyleVars(String(p["style"]));
  for (const [k, v] of Object.entries(vars)) host.style.setProperty(k, v);
  const rtl = !!host.closest("[dir=rtl]");
  host.setAttribute("data-mf-style", String(p["style"]));
  host.style.background = "var(--mf-paper)";
  host.style.color = "var(--mf-ink)";
  host.style.fontFamily = rtl ? "var(--mf-font-arabic)"
    : "var(--mf-font-latin)";
  host.style.lineHeight = "var(--mf-leading)";
};

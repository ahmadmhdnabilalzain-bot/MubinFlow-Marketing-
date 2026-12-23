// Words that rise in one by one are read as one line, and Arabic is
// never cut inside a word (W-WAVE1, motion).
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ElWords } from "../src/elements/actions/text";

describe.each(["Made to be read", "نص يُقرأ كاملًا"])("%s", (text) => {
  it("is one text for a screen reader, cut only at spaces", () => {
    const html = renderToStaticMarkup(<ElWords text={text} />);
    expect(html).toContain(`<span class="mf-sr">${text}</span>`);
    const shown = [...html.matchAll(
      /<span aria-hidden="true"[^>]*>([^<]*)<\/span>/g)].map((m) => m[1]!);
    expect(shown.map((s) => s.trim())).toEqual(text.split(" "));
  });
});

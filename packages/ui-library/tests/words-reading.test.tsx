// Words that rise in one by one are read as one line, and Arabic is
// never cut inside a word (W-WAVE1, motion).
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ElWords } from "../src/elements/actions/text";

describe.each(["Made to be read", "نص يُقرأ كاملًا"])("%s", (text) => {
  it("is one text for a screen reader, cut only at spaces", () => {
    const html = renderToStaticMarkup(<ElWords text={text} />);
    expect(html).toContain(`aria-label="${text}"`);
    // and written out once, so a copy or a search engine has it once
    expect(html.replace(/<[^>]*>/g, "").trim()).toBe(text);
    const shown = [...html.matchAll(
      /<span aria-hidden="true"[^>]*>([^<]*)<\/span>/g)].map((m) => m[1]!);
    expect(shown.map((s) => s.trim())).toEqual(text.split(" "));
  });
});

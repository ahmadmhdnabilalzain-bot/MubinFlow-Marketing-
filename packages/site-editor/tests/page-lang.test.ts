// FIX-FOLLOWUPS-7: the page's lang and dir follow whether its words
// are shown in Arabic (the gated store), not the language asked for.
import { describe, expect, it } from "vitest";
import { marketingEditorPage } from "../src/page";
import { clientGroupShown } from "../../../org/client-arabic/lines";

describe("editor page lang and dir", () => {
  it("English is ltr", () => {
    const h = marketingEditorPage({ preset: "aurora", lang: "en",
      section: false });
    expect(h).toContain('<html lang="en" dir="ltr">');
  });
  it("Arabic is rtl only once the words are gated", () => {
    const h = marketingEditorPage({ preset: "aurora", lang: "ar",
      section: false });
    expect(h).toContain(clientGroupShown("editor-words.title")
      ? '<html lang="ar" dir="rtl">' : '<html lang="en" dir="ltr">');
  });
});

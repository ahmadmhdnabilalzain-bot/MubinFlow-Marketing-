import { describe, expect, it } from "vitest";
import { CHANGE_WINDOW_MS } from "../src/lib/concept-rules";
import ar from "../src/messages/ar.json";
import en from "../src/messages/en.json";

// What the support page tells a client about changing a concept pick
// must be what the app does: a pick is final at once (LEDGER 4yc).
const said = (m: typeof en) => Object.entries(m.support.faq.locked)
  .filter(([k]) => k !== "q").map(([, v]) => v).join(" ");

describe("audit-finish: the help page on changing a pick", () => {
  it("offers no window to change it, in either language", () => {
    expect(CHANGE_WINDOW_MS).toBe(0);
    expect(said(en)).not.toMatch(/minute|hour/i);
    expect(said(ar as unknown as typeof en)).not.toMatch(/دقائق|دقيقة|ساعة/);
    expect(said(en)).toMatch(/final/i);
  });
});

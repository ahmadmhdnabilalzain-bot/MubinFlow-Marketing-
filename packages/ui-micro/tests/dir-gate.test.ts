// FIX-FOLLOWUPS-7: the direction follows the gate.
import { describe, expect, it } from "vitest";
import { clientGroupShown } from "../../../org/client-arabic/lines";
import { microDir } from "../src/strings";

describe("microDir", () => {
  it("follows whether the words are shown in Arabic", () => {
    expect(microDir("en")).toBe("ltr");
    expect(microDir("ar")).toBe(clientGroupShown("micro-words.on")
      ? "rtl" : "ltr");
  });
});

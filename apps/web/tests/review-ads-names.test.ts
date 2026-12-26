// REVIEW: the client's preview and figures pages name every platform
// the form sells, in both languages, and Google as what it is.
import { describe, expect, it } from "vitest";
import { ADS_PLATFORMS } from "@payroll/contract";
import ar from "../src/messages/ar.json";
import en from "../src/messages/en.json";

describe.each([["en", en], ["ar", ar]] as const)("%s", (_, m) => {
  it.each([["preview", m.me.adsPreview.name],
    ["figures", m.me.adsFigures.platform]] as const)(
    "the %s page names each platform", (_page, names) => {
      expect(Object.keys(names).sort()).toEqual([...ADS_PLATFORMS].sort());
      expect((names as Record<string, string>).google)
        .toBe("Google Search");
    });
});

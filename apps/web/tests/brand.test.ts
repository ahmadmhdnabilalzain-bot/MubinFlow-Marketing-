// LEDGER 4du: the app is named "MubinFlow - Marketing" (Arabic
// "مبين فلو - التسويق") wherever the app shows its own brand.
import { describe, expect, it } from "vitest";
import ar from "../src/messages/ar.json";
import en from "../src/messages/en.json";

const NAME = { en: "MubinFlow - Marketing", ar: "مبين فلو - التسويق" };

describe("the app brand string", () => {
  it("is the agreed product name in the shell", () => {
    expect(en.shell.brand).toBe(NAME.en);
    expect(ar.shell.brand).toBe(NAME.ar);
  });
  it("is the agreed product name on the sign-up pages", () => {
    expect(en.signup.brand).toBe(NAME.en);
    expect(ar.signup.brand).toBe(NAME.ar);
  });
});

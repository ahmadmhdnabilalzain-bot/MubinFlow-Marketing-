import { describe, expect, it } from "vitest";
import { langOf, withLocaleCookie } from "../src/lib/lang-param";

describe("?lang= in the address", () => {
  it("names a known language or nothing", () => {
    expect(langOf(new URL("http://x/sign-in?lang=ar"))).toBe("ar");
    expect(langOf(new URL("http://x/?a=1&lang=en"))).toBe("en");
    expect(langOf(new URL("http://x/?lang=fr"))).toBeNull();
    expect(langOf(new URL("http://x/"))).toBeNull();
  });
  it("replaces an older language cookie and keeps the others", () => {
    expect(withLocaleCookie(null, "ar")).toBe("mf_locale=ar");
    expect(withLocaleCookie("a=1; mf_locale=en; b=2", "ar"))
      .toBe("a=1; b=2; mf_locale=ar");
  });
});

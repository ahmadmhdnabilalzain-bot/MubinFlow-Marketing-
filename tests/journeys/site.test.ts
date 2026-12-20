// mubinflow.ae to the app (LEDGER 4sx, 4sw): the site's Start for
// Marketing, in each language, is followed into the app's own Start
// route: a visitor lands on sign-up with the language kept, a client
// already signed in lands in the client area; every other product
// offers Contact only, never the app.
import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { PRODUCTS, hrefFor }
  from "../../site-v2/src/content/products.js";
import { startTarget } from "../../apps/web/src/lib/start-route";

const marketing = PRODUCTS.find((p: { id: string }) => p.id === "marketing")!;

describe.each(["", "/ar"])("the site's Start for Marketing (%s)", (pre) => {
  const lang = pre === "/ar" ? "ar" : "en";
  const url = new URL(hrefFor(marketing, pre), "https://mubinflow.ae");
  it("opens the app's own Start route, language named", () => {
    expect(url.pathname).toBe("/marketing/start");
    expect(url.searchParams.get("lang")).toBe(lang);
    expect(fs.existsSync(new URL(
      "../../apps/web/src/app/start/page.tsx", import.meta.url))).toBe(true);
  });
  it("a visitor lands on sign-up with the language kept", () => {
    const to = startTarget({ signedIn: false,
      lang: url.searchParams.get("lang"), next: null });
    expect(to.startsWith("/sign-up?")).toBe(true);
    expect(new URL(to, "https://x.test").searchParams.get("lang"))
      .toBe(lang);
    expect(fs.existsSync(new URL(
      "../../apps/web/src/app/sign-up/page.tsx", import.meta.url)))
      .toBe(true);
  });
  it("a signed-in client lands in the client area", () => {
    const to = startTarget({ signedIn: true,
      lang: url.searchParams.get("lang"), next: null });
    expect(to.startsWith("/client")).toBe(true);
  });
});

describe("every other product offers Contact only (4sw)", () => {
  it("none leads to the app, and a coming one has no link", () => {
    for (const p of PRODUCTS.filter((x: { id: string }) =>
      x.id !== "marketing")) {
      const h = hrefFor(p, "");
      if (h !== null) expect(h).toMatch(/^\/contact\//);
      if (!p.live) expect(h).toBeNull();
    }
  });
});

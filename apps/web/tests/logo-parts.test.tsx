// LEDGER 5dj: the logo screen shows one line for each step of the
// package, in the package's own order.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import pkg from "../../../org/logo-package.json";
import { Gets } from "../src/app/client/logo/[order]/parts";
import { heldWords } from "../src/app/client/logo/[order]/words";

describe("what the logo screen says the client gets", () => {
  it("is the steps of the package and nothing else", () => {
    const html = renderToStaticMarkup(<Gets w={heldWords("en")} />);
    expect([...html.matchAll(/data-part="([^"]+)"/g)].map((m) => m[1]))
      .toEqual(pkg.steps.map((s) => s.id));
    expect(pkg.steps).toHaveLength(7);
    expect(html).toContain("Email signatures");
    expect(html).toContain("A guide to using them");
  });
});

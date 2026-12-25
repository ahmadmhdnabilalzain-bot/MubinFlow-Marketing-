// 5bb as settled: the site carries the depth on its opening page and on
// the pages its design names; other pages need none.
import { describe, expect, it } from "vitest";
import { richMediaResult } from "../src/bar/rich-media.mjs";

const plan = (pages?: string[]) => JSON.stringify({ pages, routes: [
  { kind: "film", why: "x", from: "record", files: ["a/hero.mp4"] }] });
const flat = { canvases: [] };
const at = (path: string, over = {}) => richMediaResult(
  { path, plan: plan(["projects"]), loaded: [], ...over }, flat).status;

describe("5bb: which pages must carry the depth", () => {
  it.each(["/", "/en/", "/ar/index.html", "/en/projects.html"])(
    "refuses a flat %s", (p) => expect(at(p)).toBe("FAIL"));

  it.each(["/en/privacy.html", "/ar/terms.html", "/en/contact.html",
    "/en/booking.html", "/en/checkout.html", "/en/marketing.html"])(
    "passes a plain %s", (p) => expect(at(p)).toBe("PASS"));

  it("passes a named page that loads the film", () => {
    expect(at("/en/projects.html", { loaded: ["/a/hero.mp4"] }))
      .toBe("PASS");
  });

  it("never fails a policy page, even with no plan at all", () => {
    expect(at("/en/privacy.html", { plan: null })).toBe("PASS");
    expect(at("/en/", { plan: null })).toBe("FAIL");
  });

  it("asks a judged page for one of the routes, not all", () => {
    const two = JSON.stringify({ routes: [
      { kind: "live-3d", why: "x" },
      { kind: "film", why: "x", from: "r", files: ["a/hero.mp4"] }] });
    expect(at("/en/", { plan: two, loaded: ["/a/hero.mp4"] }))
      .toBe("PASS");
  });
});

describe("5bb: a quick look is not the made 3D", () => {
  it("refuses a plan that carries one, though the page loads it", () => {
    const files = ["a/hero-quick-look.mp4"];
    const r = richMediaResult({ path: "/", loaded: [`/${files[0]}`],
      plan: JSON.stringify({ routes: [{ kind: "made-3d", why: "x",
        from: "record", files }] }) }, flat);
    expect([r.status, r.evidence]).toEqual(["FAIL",
      expect.stringContaining("quick look")]);
  });
});

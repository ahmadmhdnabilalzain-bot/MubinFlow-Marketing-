import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { findChromium } from "../../site-look/src/chromium";
import { a11yAll, a11yWalk, formatReport } from "../src/a11y";
import { focusShows, ratio } from "../src/a11y-focus";
import { orderChecks, reachChecks, stopChecks, type Sweep }
  from "../src/a11y-sweep";
import { toChecks } from "../src/a11y-static";
import type { A11yCheck, FocusSig, Stop, Step } from "../src/a11y-types";

const DIR = join(import.meta.dirname, "a11y-fixture");
const sig = (o: Partial<FocusSig> = {}): FocusSig => ({ os: "none",
  ow: "0px", oc: "rgb(0, 0, 0)", bs: "none", bg: "rgb(255, 255, 255)",
  fg: "rgb(0, 0, 0)", bc: "rgb(0, 0, 0)", td: "none", ...o });
const stop = (o: Partial<Stop> = {}): Stop => ({ key: 1, element: "a#x",
  tag: "a", top: 0, left: 0, dir: "ltr", dom: 1, tabindex: 0,
  role: "link", name: "Home", ...o });

describe("focus measurement", () => {
  it("sees an outline that appears", () => {
    const on = sig({ os: "solid", ow: "3px" });
    expect(focusShows(on, sig()).ok).toBe(true);
  });
  it("sees no change as no focus", () => {
    expect(focusShows(sig(), sig()).ok).toBe(false);
  });
  it("does not count an outline that was always there", () => {
    const o = sig({ os: "solid", ow: "3px" });
    expect(focusShows(o, o).ok).toBe(false);
  });
  it("counts a shadow or a clear colour change", () => {
    expect(focusShows(sig({ bs: "rgb(0,0,255) 0 0 4px" }), sig()).ok)
      .toBe(true);
    expect(focusShows(sig({ bg: "rgb(255, 230, 0)" }), sig()).ok)
      .toBe(true);
  });
  it("ignores a change nobody could see", () => {
    expect(focusShows(sig({ bg: "rgb(254, 254, 254)" }), sig()).ok)
      .toBe(false);
    expect(ratio("rgb(0, 0, 0)", "rgb(255, 255, 255)")).toBeCloseTo(21, 0);
  });
});

describe("checks from a sweep", () => {
  it("names a control with no name or role", () => {
    const bad = stopChecks(stop({ role: "generic", name: "" }), "p");
    expect(bad.find((c) => c.id === "name-and-role")?.ok).toBe(false);
    const ok = stopChecks({ ...stop(), on: sig({ os: "solid", ow: "2px" }),
      off: sig() }, "p");
    expect(ok.every((c) => c.ok)).toBe(true);
  });
  it("reports a stuck Tab as a trap", () => {
    const w: Sweep = { stops: [stop()], tabbable: [], end: "stuck" };
    const c = reachChecks(w, "p").find((x) => x.id === "focus-trap");
    expect(c?.ok).toBe(false);
  });
  it("reports a loop that skips controls", () => {
    const w: Sweep = { stops: [stop()], end: "cycle",
      tabbable: [{ key: 1, element: "a" }, { key: 2, element: "b#lost" }] };
    const c = reachChecks(w, "p");
    expect(c.some((x) => x.id === "focus-trap" && !x.ok)).toBe(true);
  });
  it("flags a positive tabindex and a jump back", () => {
    const c = orderChecks([stop({ tabindex: 2 }), stop({ key: 2, dom: 0 })],
      "p");
    expect(c.filter((x) => !x.ok)).toHaveLength(2);
  });
  it("turns findings into one fail per element", () => {
    const f = { total: 2, bad: [{ element: "a", note: "x" },
      { element: "b", note: "y" }] };
    expect(toChecks("images", f, "p", "ok")).toHaveLength(2);
    expect(toChecks("images", { total: 3, bad: [] }, "p", "ok")[0]?.ok)
      .toBe(true);
  });
});

const chrome = findChromium();
const run = (page: string, task: Step[]) => a11yWalk({ dir: DIR,
  task: [{ go: page }, ...task] });
const fails = (cs: A11yCheck[], id: string) =>
  cs.filter((c) => c.id === id && !c.ok);

describe.skipIf(!chrome)("keyboard walk on fixtures", () => {
  it("passes a clean page and finishes the task", async () => {
    const r = await run("/good.html", [
      { fill: "Full name", value: "Amal" },
      { activate: "Send request" },
      { expect: "Request sent, thank you Amal" }]);
    expect(r.checks.filter((c) => !c.ok)).toEqual([]);
    expect(r.passed).toBe(true);
    expect(r.checks.some((c) => c.id === "reduced-motion" && c.ok)).toBe(true);
    expect(formatReport(r)).toContain("PASSED");
  });
  it("follows a link by keyboard to a second page", async () => {
    const r = await run("/good.html", [{ activate: "Thanks page" },
      { expect: "Back to booking" }]);
    expect(r.passed).toBe(true);
    expect(new Set(r.checks.map((c) => c.page)).size).toBeGreaterThan(1);
  });
  it("finds every planted fault, naming the element", async () => {
    const r = await run("/bad.html", []);
    const c = r.checks;
    expect(r.passed).toBe(false);
    expect(fails(c, "images").map((x) => x.element)).toEqual(
      expect.arrayContaining(["img#logo", "img#file"]));
    expect(fails(c, "labels")[0]?.element).toBe("input#email");
    expect(fails(c, "headings")[0]?.note).toContain("h1 to h4");
    expect(fails(c, "lang")[0]?.note).toContain("not set");
    expect(fails(c, "name-and-role").map((x) => x.element)).toEqual(
      expect.arrayContaining(["div#fake \"Buy now\"", "button#icon"]));
    expect(fails(c, "focus-visible").map((x) => x.element).join())
      .toContain("button#nofocus");
    expect(fails(c, "tab-order").map((x) => x.element).join())
      .toContain("a#pos");
    expect(fails(c, "reduced-motion")[0]?.element).toContain("div.spin");
  });
  it("finds a focus trap", async () => {
    const r = await run("/trap.html", []);
    const t = fails(r.checks, "focus-trap");
    expect(t).toHaveLength(1);
    expect(t[0]?.element).toContain("button#b2");
    // a loop that skips controls says so on the trap itself
    expect(t[0]?.note).toMatch(/never reached|does not move on/);
  });
  it("fails the task when a control cannot be reached", async () => {
    const r = await run("/good.html", [{ activate: "No such button" }]);
    expect(fails(r.checks, "task-complete")).toHaveLength(1);
    expect(r.checks.some((c) => c.id === "step-2" && !c.ok)).toBe(true);
  });
  it("fails the task when the expected text never shows", async () => {
    const r = await run("/good.html", [{ expect: "Nothing like this" }]);
    expect(r.passed).toBe(false);
  });
});

describe.skipIf(!chrome)("phone and Arabic walks", () => {
  const ar: Step[] = [{ go: "/rtl.html" },
    { fill: "الاسم الكامل", value: "أمل" },
    { activate: "صباحا" }, { press: "ArrowLeft" },
    { expect: "الوقت: pm" },
    { activate: "أرسل الطلب" }, { expect: "تم الإرسال" }];
  it("walks the good page at phone size, with touch", async () => {
    const r = await a11yWalk({ dir: DIR, phone: true, task: [
      { go: "/good.html" }, { fill: "Full name", value: "Amal" },
      { activate: "Send request" }, { expect: "Request sent" }] });
    expect(r.run).toBe("phone-en");
    expect(r.checks.filter((c) => !c.ok)).toEqual([]);
  });
  it("walks an Arabic page, Tab and arrows following RTL", async () => {
    const r = await a11yWalk({ dir: DIR, locale: "ar", task: ar });
    expect(r.run).toBe("desktop-ar");
    expect(r.checks.filter((c) => !c.ok)).toEqual([]);
    expect(r.checks.some((c) => c.id === "tab-order" && c.ok)).toBe(true);
  });
  it("walks Arabic at phone size", async () => {
    const r = await a11yWalk({ dir: DIR, locale: "ar", phone: true,
      task: ar });
    expect(r.run).toBe("phone-ar");
    expect(r.passed).toBe(true);
  });
  it("runs all four with a task per language", async () => {
    const rs = await a11yAll({ dir: DIR, task: [{ go: "/good.html" }] },
      [{ go: "/rtl.html" }]);
    expect(rs.map((r) => r.run)).toEqual(["desktop-en", "phone-en",
      "desktop-ar", "phone-ar"]);
    expect(rs.every((r) => r.passed)).toBe(true);
  });
});

describe("reading direction", () => {
  it("flags focus running left to right on a right-to-left row", () => {
    const a = stop({ dir: "rtl", left: 100 });
    const b = stop({ key: 2, dir: "rtl", left: 300, dom: 2 });
    expect(orderChecks([a, b], "p").some((c) => !c.ok)).toBe(true);
    const ok = stop({ key: 2, dir: "rtl", left: 20, dom: 2 });
    expect(orderChecks([a, ok], "p").every((c) => c.ok)).toBe(true);
  });
});

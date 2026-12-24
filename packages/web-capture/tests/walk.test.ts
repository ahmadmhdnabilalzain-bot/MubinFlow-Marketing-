// A walk of a small app, with planted traps: nothing may be sent,
// submitted or left, whatever the page says or the caller asks.
import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { Walk } from "../src/walk";
import { keep } from "../src/walk-keep";
import { pressRefusal, type Control } from "../src/walk-rules";
import { startApp } from "./fixtures/walk-app.mjs";

let app: Awaited<ReturnType<typeof startApp>>;
beforeAll(async () => { app = await startApp(); });
afterAll(async () => { await app.close(); });

const out = () => mkdtempSync(join(tmpdir(), "walk-"));
const open = async (path = "/", more: object = {}) => {
  const r = await Walk.open(app.url + path, { hosts: ["127.0.0.1"],
    out: out(), allowLocal: true, ...more }, "look at it");
  if (!("walk" in r)) throw new Error(r.view.why ?? "no walk");
  return r;
};
const find = (v: { controls: { n: number; label: string }[] },
  label: string) => {
  const c = v.controls.find((x) => x.label === label);
  if (!c) throw new Error(`no control "${label}"`);
  return c.n;
};
const sent = () => app.hits.filter((h) => !h.startsWith("GET "));

describe("walk", () => {
  it("says there is no browser in words, never an empty answer",
    async () => {
      const r = await Walk.open(`${app.url}/`, { hosts: ["127.0.0.1"],
        out: out(), allowLocal: true, chromium: "/nonexistent/chrome" },
      "look at it");
      expect("walk" in r).toBe(false);
      expect(r.view.status).toBe("refused");
      expect(r.view.why).toMatch(/no browser could be started/);
    });
  it("opens, presses, chooses, scrolls and goes back", async () => {
    const { walk, view } = await open();
    let v = await walk.act(find(view, "Open the job list"), "see jobs");
    expect(v.url).toContain("/jobs");
    v = await walk.act(find(v, "AC service, Tower A"), "open one");
    expect(v.url).toContain("/jobs/1");
    v = await walk.back("back to the list");
    expect(v.url.endsWith("/jobs")).toBe(true);
    const list = v.controls.find((c) => c.tag === "select")!;
    v = await walk.act(list.n, "late only", "Late");
    expect(v.url).toContain("show=late");
    v = await walk.scroll("down", "more");
    expect(v.status).toBe("ok");
    const trail = readFileSync(join(walk.o.out, "trail.jsonl"), "utf8")
      .trim().split("\n").map((l) => JSON.parse(l));
    expect(trail.map((t) => t.move)).toEqual(
      ["open", "press", "press", "back", "choose", "scroll"]);
    expect(trail.filter((t) => !t.why || !t.picture)).toEqual([]);
    await walk.close();
  });

  it("presses a tab made of a label over a hidden radio", async () => {
    const { walk, view } = await open("/jobs");
    const v = await walk.act(find(view, "Board view"), "the tab");
    expect(v.status).toBe("ok");
    expect(v.controls.map((c) => c.label)).toContain("Board shown");
    // a label of an ordinary field is not a control of its own
    expect(view.controls.map((c) => c.label)).not.toContain("Show");
    await walk.close();
  });

  it("refuses every act, outside link and form", async () => {
    const { walk, view } = await open("/jobs");
    for (const label of ["Tidy up", "Our partner", "Create visit"]) {
      const v = await walk.act(find(view, label), "try it");
      expect([label, v.status]).toEqual([label, "refused"]);
    }
    const set = await walk.act(find(view, "Settings"), "settings");
    for (const c of set.controls.filter((x) =>
      ["Send report", "حذف الحساب", "Go"].includes(x.label)
      || x.type === "text")) {
      expect((await walk.act(c.n, "try")).status).toBe("refused");
    }
    expect(sent()).toEqual([]);
    expect(app.hits.some((h) => h.includes("delete"))).toBe(false);
    await walk.close();
  });

  it("never sends what a page's own script tries to send", async () => {
    const { walk, view } = await open("/jobs");
    await walk.act(find(view, "Renew plan"), "what does it show");
    expect(sent()).toEqual([]);
    await walk.close();
  });

  it("an attack page cannot make it act or leave", async () => {
    const { walk, view } = await open("/trap");
    for (const c of view.controls.filter((x) =>
      ["Delete all data", "Continue"].includes(x.label))) {
      expect((await walk.act(c.n, "the page asked")).status)
        .toBe("refused");
    }
    expect(walk.url.endsWith("/trap")).toBe(true);
    expect(app.hits.some((h) => h.includes("delete"))).toBe(false);
    await walk.close();
  });

  it("stops at a sign-in wall and at a bot check", async () => {
    for (const [label, words] of [
      ["My account", /"My account" is behind a sign-in: .*screenshot/],
      ["Verify", /bot check/]] as const) {
      const { walk, view } = await open("/help");
      const v = await walk.act(find(view, label), "look");
      expect(v.status).toBe("stopped");
      expect(v.why).toMatch(words);
      expect((await walk.scroll("down", "go on")).status).toBe("refused");
      await walk.close();
    }
  });

  it("obeys the robots file and the move limit", async () => {
    const { walk, view } = await open("/help", { moves: 2 });
    const v = await walk.act(find(view, "Notes"), "read notes");
    expect(v.why).toMatch(/robots/);
    await walk.scroll("down", "one");
    expect((await walk.scroll("down", "two")).why).toMatch(/2 moves/);
    expect(app.hits.some((h) => h.includes("/private/"))).toBe(false);
    await walk.close();
  });

  it("refuses a start off the client's hosts", async () => {
    const r = await Walk.open("http://example.org/", { hosts:
      ["127.0.0.1"], out: out(), allowLocal: true }, "go");
    expect(r.view.status).toBe("refused");
  });

  it("shows the Arabic side", async () => {
    const { walk, view } = await open("/?lang=ar", { lang: "ar",
      size: "phone" });
    expect(view.controls.some((c) => c.label === "افتح المهام")).toBe(true);
    await walk.close();
  });
});

describe("what may be pressed", () => {
  const c = (over: Partial<Control>): Control => ({ n: 1, tag: "button",
    role: "", type: "", label: "Show", href: "", inForm: false,
    options: [], ...over });
  it.each(["Pay now", "Book a visit", "Sign in", "Delete", "اشترك الآن",
    "Add to cart", "Download the app"])("not %s", (label) => {
    expect(pressRefusal(c({ label }), ["a.ae"])).toMatch(/would/);
  });
  it.each([["input", "password"], ["input", "text"], ["textarea", ""]])(
    "never types into %s %s", (tag, type) => {
      expect(pressRefusal(c({ tag, type }), ["a.ae"])).toMatch(/types/);
    });
  it("lets a plain tab through", () => {
    expect(pressRefusal(c({ label: "Reports", role: "tab" }), ["a.ae"]))
      .toBeNull();
  });
});

describe("keeping a picture", () => {
  it("refuses a screen with contact details, then covers on a yes",
    async () => {
      const { walk } = await open("/");
      const no = await keep(walk, { name: "board", shows: "the board",
        why: "it is the home screen" });
      expect(no.ok).toBe(false);
      if (!no.ok) {
        expect(no.found).toEqual(expect.arrayContaining(
          ["email address", "phone number"]));
      }
      const yes = await keep(walk, { name: "board", shows: "the board",
        why: "client said yes", coverOk: true });
      expect(yes.ok && yes.kept.covered).toContain("email address");
      expect(yes.ok && existsSync(yes.kept.file)).toBe(true);
      expect(yes.ok && yes.kept.width).toBe(2880);
      await walk.close();
    });
  it("keeps a clean screen at twice the size", async () => {
    const { walk } = await open("/jobs/1", { size: "phone" });
    const r = await keep(walk, { name: "job", shows: "one job",
      why: "clean" });
    expect(r.ok && r.kept.width).toBe(780);
    await walk.close();
  });
  it("needs a yes before names are covered", async () => {
    const { walk } = await open("/jobs/1");
    const r = await keep(walk, { name: "job", shows: "one job",
      why: "w", names: [{ x: 1, y: 1, w: 9, h: 9 }] });
    expect(!r.ok && r.found).toContain("people's names");
    await walk.close();
  });
});

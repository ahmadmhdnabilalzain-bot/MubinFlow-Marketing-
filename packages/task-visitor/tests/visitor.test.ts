import { mkdtempSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { findChromium } from "../../site-look/src/chromium";
import { runPanel } from "../src/panel";
import { book, BOOK_WORDS, click, good, replay, SITE, type }
  from "./kit";

const have = findChromium() !== null;
const out = () => mkdtempSync(path.join(tmpdir(), "visitor-"));
const panel = (session: ReturnType<typeof replay>, over = {}) =>
  runPanel({ session, model: "recorded", task: book, dir: SITE,
    out: out(), n: 5, maxSteps: 8, ...over });

describe.skipIf(!have)("blind visitors on the local fixture", () => {
  it("passes at 4 of 5; a wrong turn and a give-up are recorded",
    async () => {
      const s = replay([good(), good(),
        [click("No such button"), ...good()], good(),
        [click("Services"), { do: "give_up", reason: "no booking" }]]);
      const r = await panel(s);
      expect(r.passes).toBe(4);
      expect(r.passed).toBe(true);
      expect(r.passLine).toBe(4);
      expect(r.wrongTurns).toBe(1);
      expect(r.medianSteps).toBe(5);
      expect(r.stalls).toHaveLength(1);
      expect(r.stalls[0]!.reason).toBe("no booking");
      expect(r.stalls[0]!.url).toContain("/services.html");
      const quit = r.visitors.find((v) => v.ended === "gave-up")!;
      expect(quit.steps).toBe(2);
    });

  it("fails at 3 of 5", async () => {
    const r = await panel(replay([good(), good(), good(),
      [click("Services")], [click("Services")]]));
    expect(r.passes).toBe(3);
    expect(r.passed).toBe(false);
    expect(r.visitors.filter((v) => v.ended === "stopped")).toHaveLength(2);
  });

  it("does not count a form sent with the wrong day", async () => {
    const r = await panel(replay([good("Monday")]), { n: 1 });
    expect(r.passes).toBe(0);
    expect(r.visitors[0]!.ended).toBe("stopped");
  });

  it("stops a visitor at the step limit", async () => {
    const r = await panel(replay([Array.from({ length: 20 }, () =>
      ({ do: "scroll", direction: "down" }))]), { n: 1, maxSteps: 4 });
    const v = r.visitors[0]!;
    expect(v.ended).toBe("limit");
    expect(v.steps).toBe(4);
    expect(v.stall!.reason).toBe("step limit reached");
  });

  it("is blind: the task in words, no goal, no other visitors",
    async () => {
      const s = replay([good()]);
      await panel(s, { n: 3 });
      expect(s.seen).toHaveLength(3);
      for (const r of s.seen) {
        expect(r.first).toContain(BOOK_WORDS);
        expect(r.system + r.first).not.toMatch(/Tuesday"|\/book"|v[123]/);
        expect(r.tools.map((t) => t.name)).toEqual(["act"]);
        expect(r.native).toEqual([]);
      }
      expect(new Set(s.seen.map((r) => r.first)).size).toBe(1);
    });

  it("refuses a tool that is not listed and an action out of shape",
    async () => {
      const s = replay([[{ do: "teleport" }, ...good()]]);
      const r = await panel(s, { n: 1 });
      expect(r.visitors[0]!.wrongTurns).toBe(1);
      expect(r.visitors[0]!.passed).toBe(true);
    });

  it("shows the screenshot and the controls after each action",
    async () => {
      const s = replay([good()]);
      const dir = out();
      await runPanel({ session: s, model: "m", task: book, dir: SITE,
        out: dir, n: 1 });
      const first = s.replies[0]!;
      expect(first.text).toContain('[textbox] "Your name"');
      expect(first.text).toContain("Book a consultation");
      expect(first.images[0]!.mediaType).toBe("image/png");
      expect(existsSync(first.images[0]!.path)).toBe(true);
      expect(s.seen[0]!.first).toContain('[link] "Services"');
    });

  it("sees only what is in view until it scrolls", async () => {
    const task = { words: "Meet the team.", startPath: "/long.html",
      goal: { kind: "url" as const, contains: "/team.html" } };
    const s = replay([[click("Meet the team"),
      { do: "scroll", direction: "down" },
      { do: "scroll", direction: "down" },
      { do: "scroll", direction: "down" }, click("Meet the team")]]);
    const r = await runPanel({ session: s, model: "m", task, dir: SITE,
      out: out(), n: 1, maxSteps: 8 });
    const v = r.visitors[0]!;
    expect(v.log[0]!.ok).toBe(false);
    expect(v.log[0]!.wrong).toBe(true);
    expect(v.passed).toBe(true);
  });

  it("checks a text goal, and counts going back as a wrong turn",
    async () => {
      const task = { words: "Find what services are offered.",
        goal: { kind: "text" as const, contains: "websites and print" } };
      const s = replay([[click("Services"), click("Home"),
        click("Services")]]);
      const r = await runPanel({ session: s, model: "m", task, dir: SITE,
        out: out(), n: 1 });
      expect(r.visitors[0]!.passed).toBe(true);
      expect(r.visitors[0]!.steps).toBe(1);
      const back = replay([[click("Services"), click("Home"),
        click("Services"), click("Home")]]);
      const t2 = { ...task, goal: { kind: "text" as const,
        contains: "never on the page" } };
      const r2 = await runPanel({ session: back, model: "m", task: t2,
        dir: SITE, out: out(), n: 1, maxSteps: 4 });
      expect(r2.visitors[0]!.wrongTurns).toBe(3);
    });

  it("needs a build folder for a form goal", async () => {
    await expect(runPanel({ session: replay([[]]), model: "m",
      task: book, url: "http://127.0.0.1:1/", out: out() }))
      .rejects.toThrow(/build folder/);
  });
});

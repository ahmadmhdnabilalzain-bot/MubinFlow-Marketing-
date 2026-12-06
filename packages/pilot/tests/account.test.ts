import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { drive } from "../src/driver";
import { openPilot } from "../src/host";
import { buildPage } from "../src/page";
import { ROOT, decisionsOf, scripted, tempRun } from "./kit";

const at = "2026-12-06T08:30:00+04:00";
const WORDS = "let the expert decide";

describe("the owner's account, and the standing choice", () => {
  it("enters each covered approval as a dated decision of the owner",
    async () => {
      const folder = tempRun();
      const o = await openPilot({ folder, root: ROOT,
        session: scripted() });
      if (!o.ok) throw new Error(o.message);
      const plan = { kind: "plan" as const, id: "plan-1", by: "owner", at,
        card: "pm_demo_a1", authority: WORDS };
      let on = false;
      for (let i = 0; i < 6; i += 1) {
        const s = await drive(o.pilot, decisionsOf({
          standing: { by: "owner", at, words: WORDS,
            covers: ["approve-document", "release-document"] },
          decisions: on ? [plan] : [] }));
        if (s.waiting.some((w) => w.screen === "plan")) on = true;
      }
      await o.pilot.close();
      const p = await buildPage(folder);
      if (!p.ok) throw new Error(p.message);
      const html = readFileSync(p.file, "utf8");
      for (const part of ["The run in plain words", "Who did what, in "
        + "order", "The competitor and market study", "Each piece of "
        + "content", "Every decision a person made",
      "Where the module fell short", `Authority: "${WORDS}"`,
      "entered from the owner's standing choice",
      "Time and cost", 'href="#doc-client-brief-v1"',
      'href="#run-']) expect(html, part).toContain(part);
      const bad = /<li>[^<]*<a[^>]*>[^<]*<\/a>: <b class=bad>[^<]*/g;
      expect(html.match(bad) ?? []).toEqual([]);
    }, 120_000);
});

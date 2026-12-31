// A held talk's row names the order it holds: a person's answer wakes that
// order only by it (row-order.ts). The talks of the team's own shelf are
// found by their task; an order's own talks have no other tie.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { adsPreviewOver } from "../src/ads-preview";
import { GATE, preflightMaker, type PanelRead } from "../src/ads-preflight";
import type { AdsPlan } from "../src/ads-ports";
import { ADS_TALKS } from "../src/ads-talk";
import { C, ORDER, rig, START } from "./ads-kit";
import { yesSigner } from "./ads-sign-kit";
import { passClock } from "./pass-clock-kit";

/** Each raiser of a talk row, and how many arguments name its order. */
const RAISERS: [RegExp, number][] = [
  [/\bmarketingTalksHeldTold\(/g, 7], [/\bmarketingTalkHeldAlarm\(/g, 8],
  [/\bcapDoor\.held\(/g, 5]];

/** The arguments of the call whose "(" stands before `from`. */
function args(text: string, from: number): string[] {
  const out = [""];
  for (let i = from, deep = 0, quote = ""; i < text.length; i += 1) {
    const c = text[i]!;
    if (quote || "\"'`".includes(c)) {
      if (!quote) quote = c;
      else if (c === quote && text[i - 1] !== "\\") quote = "";
      out[out.length - 1] += c;
      continue;
    }
    if ("([{".includes(c)) deep += 1;
    if (")]}".includes(c)) deep -= 1;
    if (deep < 0) break;
    if (c === "," && deep === 0) out.push("");
    else out[out.length - 1] += c;
  }
  return out.map((x) => x.trim()).filter(Boolean);
}

describe("every raiser of a talk row in the order code", () => {
  it("names its order", () => {
    const bad: string[] = [];
    let found = 0;
    for (const pkg of ["worker-service", "host-prod"]) {
      const src = path.resolve(import.meta.dirname, "../..", pkg, "src");
      for (const f of fs.readdirSync(src).filter((x) => x.endsWith(".ts"))) {
        const text = fs.readFileSync(path.join(src, f), "utf8");
        for (const [call, n] of RAISERS) {
          for (const m of text.matchAll(call)) {
            found += 1;
            if (args(text, m.index + m[0].length).length < n) {
              bad.push(`${pkg}/${f}: ${m[0]}`);
            }
          }
        }
      }
    }
    expect(found).toBeGreaterThanOrEqual(5);
    expect(bad).toEqual([]);
  });
});

describe("an ad held on its reader's talk", () => {
  it("raises a row that names the order", async () => {
    const plan: AdsPlan = { id: `${ORDER}-plan1`, monthlyAed: 3001,
      totalAed: 3000, startDate: "2026-12-02", platforms: [{
        platform: "meta", adAccountId: "meta-1", dailyAed: 50, days: 30,
        totalAed: 1500 }] };
    // the reader stops the ad, then goes away once the writer has mended it
    let down = false, mended = false;
    const read: PanelRead = async (q) => {
      // a clear with no words is no pass: it is asked until a person must
      if (down) return { verdict: "clear", why: "", costMicros: 1 };
      return q.question === GATE.question && q.material.includes("best")
        ? { verdict: "stop", why: "not passed", costMicros: 1 }
        : { verdict: "clear", why: "plain", costMicros: 1 };
    };
    const r = rig();
    const put = r.records.put.bind(r.records);
    r.records.put = async (k, key, v) => {
      await put(k, key, v);
      if (k === ADS_TALKS && mended) down = true;
    };
    const clock = passClock(START);
    const preview = adsPreviewOver(r.e as never, preflightMaker(r.e as never,
      async (_c, _o, _p, change) => {
        if (change) mended = true;
        return [{ id: "cr-meta", platform: "meta", text: {
          en: change ? "Fresh bread." : "The best bread.", ar: "" } }];
      }, read, yesSigner,
    async () => ({ goal: "more walk-ins" }), clock.now), clock.now);
    const show = clock.pass(() => preview.show(C, ORDER, plan));
    // one asking a pass: held, and its row raised, at the third
    for (let i = 0; i < 3; i += 1) await expect(show()).rejects.toThrow();
    const rows = await r.e.host.ports.store.list(C, "alarm",
      (a) => a.kind === "talk-held");
    if (!rows.ok) throw new Error(rows.message);
    expect(rows.records.map((x) => x.record.order)).toEqual([ORDER]);
  });
});

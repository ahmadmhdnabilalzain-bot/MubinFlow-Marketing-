// LEDGER 4xa: the month plan on the client's order view: every post
// with its day, time, hook, caption and hashtags, a video's script to
// approve or edit, and no screen that says 72 hours.
import { prerender } from "react-dom/static";
import { describe, expect, it } from "vitest";
import { MonthPlan } from "../src/components/client/month-plan";
import type { Month } from "../src/server/social-view";

const html = async (el: React.ReactElement) => {
  const { prelude } = await prerender(el);
  return new Response(prelude).text();
};
const base = { platform: "instagram", day: "2026-12-28", time: "12:30",
  caption: { en: "Fresh bread", ar: "خبز طازج" }, files: [],
  standIn: false, status: "held", stage: "first", reminded: false,
  revised: 0, hashtags: ["#bakery"] } as const;
const month = { pieces: [
  { ...base, id: "p1", kind: "post", hook: { en: "Hot", ar: "ساخن" } },
  { ...base, id: "p9", kind: "reel", scripting: { text: { en: "A slow "
    + "pour at dawn", ar: "x" }, status: "open", openedAt: "x",
  deadline: "2026-12-23T08:00:00.000Z", edits: 0 } },
  { ...base, id: "p10", kind: "reel", scripting: { text: { en: "Done",
    ar: "x" }, status: "approved", by: "silence", openedAt: "x",
  deadline: "x", edits: 0 } }],
answerHours: 48, scripts: { openedAt: "x", deadline: "2026-12-23T08:00:00.000Z",
  videoFrom: "2026-12-25" } } as unknown as Month;
const noop = async () => {};

describe("the month plan", () => {
  it("shows every post and the scripts to approve or edit", async () => {
    const h = await html(<MonthPlan month={month} order="o1" l="en"
      at="2026-12-21T08:00:00Z" approve={noop} edit={noop} />);
    expect(h).toContain('data-testid="plan"');
    expect((h.match(/data-testid="plan-piece"/g) ?? []).length).toBe(3);
    expect(h).toContain("A slow pour at dawn");
    expect(h).toContain('data-testid="approve-script"');
    expect(h).toContain('data-testid="edit-script"');
    expect(h).toContain("#bakery");
    expect(h).toMatch(/Wednesday 23 Dec/);
    expect(h).toMatch(/Approved as written: no answer in time/);
    expect(h).not.toMatch(/72/);
  });
  it("states no closing time where silence approves no script", async () => {
    for (const answerHours of [null, undefined]) {
      const h = await html(<MonthPlan month={{ ...month,
        answerHours } as Month} order="o1" l="en"
      at="2026-12-21T08:00:00Z" approve={noop} edit={noop} />);
      expect(h).not.toContain('data-testid="window"');
    }
  });
  it("shows nothing once the month is shown for review", async () => {
    const shown = { ...month, pieces: month.pieces.map((p) => ({ ...p,
      shownAt: "x" })) } as Month;
    const h = await html(<MonthPlan month={shown} order="o1" l="en"
      at="x" approve={noop} edit={noop} />);
    expect(h).not.toContain('data-testid="plan"');
  });
});

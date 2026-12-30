// Every pre-make rule holds at the queue every paid picture and film
// passes (4tp, 4tr, 4tn, 4pk), so on the media road too. A refused make
// sends nothing.
import { describe, expect, it } from "vitest";
import { falAdapter, falSpec } from "../src/adapter-fal";
import { runQueued } from "../src/queue-film";
import { CLIENT, falQueue } from "./kit";
import { config } from "../../../tools/lib/pre-make.mjs";

const live: any = { ...config(), visualMaking: { paused: false } };

async function send(more: Record<string, unknown>) {
  const s = falQueue("image");
  const c: any = { client: CLIENT, key: "id:secret", http: s.http,
    timeoutMs: 60_000, filmDelivery: "inline", sleep: async () => {},
    work: "piece",
    ceilings: {}, references: [], premake: live,
    checklist: live.requiredGuidelines, ...more };
  const out: any = await runQueued(c, falSpec("stand/in",
    { prompt: "a loaf on a plate" }, "picture"), "fal");
  return { out, seen: s.seen, c };
}
const refused = async (more: Record<string, unknown>, why: RegExp) => {
  const { out, seen } = await send(more);
  expect(out.ok).toBe(false);
  expect(out.code).toBe("render-refused");
  expect(out.message).toMatch(why);
  expect(seen).toHaveLength(0);
};

describe("the pre-make rules at the paid queue", () => {
  it("no 4tr: makes nothing while visual making is paused", () =>
    refused({ premake: { ...live, visualMaking: { paused: true } } },
      /paused/));

  it("no 4tp: makes nothing by a path that is not the approved one", () =>
    refused({ premake: { ...live,
      approvedPaths: { pictures: ["the-studio"] } } }, /the-studio/));

  it("no 4pk: takes no rival or captured picture as input", () =>
    refused({ inputs: [{ source: "rival capture of a page" }] },
      /rival, capture or stock/));

  it("no 4tn: makes nothing without the guideline checklist", () =>
    refused({ checklist: undefined }, /guideline files/));

  it("sends a clean make", async () => {
    const { out, seen } = await send({});
    expect(out.ok).toBe(true);
    expect(seen.length).toBeGreaterThan(0);
  });

  it("holds them on the media road, not only in runFalOp", async () => {
    const s = falQueue("image");
    const c: any = { client: CLIENT, key: "id:secret", http: s.http,
      timeoutMs: 60_000, planId: "plan-call-1",
      work: "piece", filmDelivery: "inline",
      sleep: async () => {}, ceilings: {}, references: [],
      premake: { ...live, visualMaking: { paused: true } } };
    const out: any = await falAdapter.generate(c,
      { kind: "image", model: "nano_banana_3",
        asked: { width: 1024, height: 1024 } } as never,
      { kind: "image", prompt: "a loaf on a plate" } as never);
    expect(out.message).toMatch(/paused/);
    expect(s.seen).toHaveLength(0);
  });
});

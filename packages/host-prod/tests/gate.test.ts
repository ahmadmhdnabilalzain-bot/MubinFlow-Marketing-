// The release gate in the production host (round 51 GATE2): the built
// services carry the host's model session and a finder of the words,
// so an Arabic post is read before release. Recorded answers only.
import { describe, expect, it } from "vitest";
import { marketingFixture, marketingGateActions }
  from "@payroll/marketing/marketing";
import { hostServices } from "../src";
import { freshDb, host, CLIENT, START } from "./kit";

const PASS = { verdict: "passed", findings: [], words: "Fine." };
const EN = ["Fresh bread", "Every morning"];
const ID = "6c0b5c58-0a1d-4c1e-8f3a-222222222222";
const AID = "7d0b5c58-0a1d-4c1e-8f3a-333333333333";

/** A recorded session: every reader gives `verdict`. */
const session = (verdict: "passed" | "failed") => ({ run: async (r: any) => {
  const w = /^Reader: (\S+)/.exec(r.system)?.[1] ?? "?";
  const f = verdict === "passed" ? [] : [{ line: 1, span: "x",
    problem: "p", fix: "f", risk: "legal" }];
  const a = w === "compare" ? { drift: false, points: [] }
    : w === "back-translation"
      ? { verdict, words: "Read.", findings: f, english: EN }
      : { verdict, words: "Read.", findings: f };
  await r.dispatch(w === "compare" ? "submit_comparison"
    : "submit_reading", a);
  return { reason: "finished" as const, turns: 1, costMicros: 1,
    usage: { inputTokens: 1, outputTokens: 1, cachedTokens: 0 } };
} });

async function store(h: Awaited<ReturnType<typeof host>>, words: string) {
  const post = { id: ID, client: CLIENT, platform: "x", kind: "text",
    builtFrom: [{ artifact: "client-brief", version: 1 }], media: [],
    words, dueAt: START, state: "ready", platformFields: {} };
  const p = await h.ports.store.create(CLIENT, "post", post as never);
  const a = { ...marketingFixture("action"), id: AID, client: CLIENT,
    payload: { type: "post", ref: ID, hash: "a".repeat(64) },
    carriesArabic: true, platform: "x" };
  const w = await h.ports.store.create(CLIENT, "action", a as never);
  return p.ok && w.ok;
}

const run = (h: any) => marketingGateActions(h.ports.store, CLIENT, [AID],
  hostServices(h).gate, START);

describe("the release gate in the production host", () => {
  it("releases a passing Arabic piece", async () => {
    const h = await host(await freshDb(), { session: session("passed") });
    expect(await store(h, "مرحباً بكم في مخبزنا\nخبز طازج كل صباح")).toBe(true);
    expect(await run(h)).toEqual({ ok: true });
    const g: any = await h.ports.store.get(CLIENT, "gate-result", AID);
    expect(g.record.status).toBe("released");
    await h.close();
  });
  it("holds a failing Arabic piece", async () => {
    const h = await host(await freshDb(), { session: session("failed") });
    await store(h, "مرحباً بكم في مخبزنا\nخبز طازج كل صباح");
    const r: any = await run(h);
    expect(r.ok).toBe(false);
    expect(r.message).toContain("Left out");
    await h.close();
  });
  it("holds an Arabic action whose words are not stored", async () => {
    const h = await host(await freshDb(), { session: session("passed") });
    const a = { ...marketingFixture("action"), id: AID, client: CLIENT,
      payload: { type: "post", ref: ID, hash: "a".repeat(64) },
      carriesArabic: true, platform: "x" };
    await h.ports.store.create(CLIENT, "action", a as never);
    const r: any = await run(h);
    expect(r.ok).toBe(false);
    expect(r.message).toContain("not reachable");
    await h.close();
  });
});

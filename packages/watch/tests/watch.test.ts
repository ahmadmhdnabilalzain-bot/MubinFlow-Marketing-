import { describe, expect, it } from "vitest";
import { memoryBook, scriptedNotifier, scriptedPort, scriptedDay,
  quietDay, evaluate, watchPass, webhookNotifier, failuresByCause,
  lapsing, vendorUse, queueView, unjoinedHealth } from "../src";

const NOW = "2026-12-07T10:00:00.000Z";
const later = (min: number) =>
  new Date(Date.parse(NOW) + min * 60_000).toISOString();

describe("the rules", () => {
  it("find nothing on a quiet day", () => {
    expect(evaluate(quietDay(NOW))).toEqual([]);
  });
  it("find each cause of the hard day, once each", () => {
    const c = evaluate(scriptedDay(NOW));
    const by = (r: string) => c.filter((x) => x.rule === r);
    expect(by("wait-past-bound").map((x) => x.subject))
      .toEqual(["agent-run"]);
    expect(by("failure-rate")).toHaveLength(1);
    expect(by("client-budget-80").map((x) => x.client).sort())
      .toEqual(["demo-bakery", "demo-garage"]);
    expect(by("client-budget-100").map((x) => x.client))
      .toEqual(["demo-garage"]);
    expect(by("vendor-budget-80").map((x) => x.subject))
      .toEqual(["model-provider"]);
    expect(by("vendor-refusing")).toHaveLength(1);
    expect(by("grant-lapse-7")).toHaveLength(2);
    expect(new Set(c.map((x) => x.key)).size).toBe(c.length);
  });
  it("are data: a changed rule changes the answer", () => {
    const c = evaluate(scriptedDay(NOW), [{ id: "g",
      kind: "grant-lapse", agent: "client-onboarding",
      severity: "info", days: 90 }]);
    expect(c).toHaveLength(3);
  });
});

describe("a pass", () => {
  it("raises each cause once, however often it looks", async () => {
    const book = memoryBook();
    const n = scriptedNotifier();
    // The facts are fixed; only the time of looking moves.
    const port = scriptedPort((t) => ({ ...scriptedDay(NOW), at: t }));
    const o = { port, book, notifiers: [n], now: () => NOW };
    const a = await watchPass(o);
    const b = await watchPass({ ...o, now: () => later(1) });
    expect(a.ok && a.raised.length).toBeGreaterThan(5);
    expect(b.ok && b.raised.length).toBe(0);
    expect(n.sent.length).toBe((await book.list()).length);
  });
  it("raises a new alert when the cause is a new one", async () => {
    const book = memoryBook();
    const n = scriptedNotifier();
    const days = (t: string) => scriptedDay(t);
    const o = { port: scriptedPort(days), book, notifiers: [n] };
    await watchPass({ ...o, now: () => NOW });
    const r = await watchPass({ ...o, now: () => later(24 * 60) });
    expect(r.ok && r.raised.some((x) => x.rule === "client-budget-100"))
      .toBe(true);
  });
  it("retries a failed send without raising again", async () => {
    const book = memoryBook();
    const n = scriptedNotifier("hook", 1);
    const o = { port: scriptedPort(scriptedDay), book,
      notifiers: [n], now: () => NOW };
    await watchPass(o);
    expect(n.sent.length).toBe((await book.list()).length - 1);
    const r = await watchPass(o);
    expect(r.ok && r.raised.length).toBe(0);
    expect(n.sent.length).toBe((await book.list()).length);
    expect((await book.list()).every((a) =>
      a.sends.hook?.state === "sent")).toBe(true);
  });
  it("says so when health is not joined", async () => {
    const r = await watchPass({ port: unjoinedHealth,
      book: memoryBook(), notifiers: [], now: () => NOW });
    expect(r).toMatchObject({ ok: false, code: "not-connected" });
  });
});

describe("the webhook", () => {
  const alert = { id: "a", rule: "r", agent: "operations-manager" as const,
    severity: "warn" as const,
    subject: "s", client: null, message: "m", raisedAt: NOW, sends: {} };
  it("refuses not-connected and names the missing secret", async () => {
    const w = webhookNotifier({ secrets: async () => null,
      http: async () => ({ status: 200 }) });
    expect(await w.send(alert)).toMatchObject({ ok: false,
      refused: true,
      reason: expect.stringContaining("watch-webhook-url") });
  });
  it("sends the key in a header and never in the address", async () => {
    const seen: { url: string; headers: Record<string, string> }[] = [];
    const w = webhookNotifier({
      secrets: async (n) => n.endsWith("url") ? "https://hook.test/in"
        : "k-test-value",
      http: async (r) => { seen.push(r); return { status: 204 }; } });
    expect(await w.send(alert)).toEqual({ ok: true });
    expect(seen[0]!.url).toBe("https://hook.test/in");
    expect(seen[0]!.headers.authorization).toBe("Bearer k-test-value");
  });
  it("reports a refusal without the key", async () => {
    const w = webhookNotifier({ secrets: async () => "k-test-value",
      http: async () => { throw new Error("k-test-value leaked"); } });
    const r = await w.send(alert);
    expect(JSON.stringify(r)).not.toContain("k-test-value");
    expect(r.ok).toBe(false);
  });
});

describe("the view", () => {
  const s = scriptedDay(NOW);
  it("counts failures by cause in the hour and the day", () => {
    const c = failuresByCause(s);
    expect(c[0]).toEqual({ cause: "vendor-refused", hour: 7, day: 7 });
    expect(c.find((x) => x.cause === "vendor-timeout"))
      .toMatchObject({ hour: 0, day: 1 });
  });
  it("marks the late queue, the refusing vendor, the lapsing", () => {
    expect(queueView(s).find((q) => q.kind === "agent-run")!.late)
      .toBe(true);
    expect(vendorUse(s.vendors[0]!, NOW)).toBe("refusing");
    expect(vendorUse(s.vendors[1]!, NOW)).toBe("ok");
    expect(lapsing(s).map((g) => g.client))
      .toEqual(["demo-garage", "demo-bakery"]);
  });
});

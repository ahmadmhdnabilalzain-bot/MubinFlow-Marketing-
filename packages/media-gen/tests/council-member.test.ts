// The council's Gemini member against a scripted stand-in: no live
// call, no key.
import { describe, expect, it } from "vitest";
import { marketingGeminiCouncilMember } from "../src";
import { json, scripted } from "./kit";

const RELAY = "https://relay.example.test";
const ask = (signal = new AbortController().signal) => ({
  phase: "draft" as const, system: "role", prompt: "question", signal,
  retry: () => true });
const reply = json(200, { candidates: [{ content: { parts: [
  { text: '{"ok":true}' }] }, finishReason: "STOP" }],
usageMetadata: { promptTokenCount: 1000, candidatesTokenCount: 200 } });

describe("the Gemini council member", () => {
  it("answers through the relay and reports its cost and vendor", async () => {
    const s = scripted(() => reply);
    const m = marketingGeminiCouncilMember({ id: "gemini", http: s.http,
      relay: RELAY, job: "INT-council" });
    const a = await m.ask(ask());
    expect(a.text).toBe('{"ok":true}');
    expect(a.costUsd).toBeGreaterThan(0);
    expect([m.vendor, m.readsPacks]).toEqual(["google", undefined]);
    expect(s.seen[0]!.url).toContain(`${RELAY}/generativelanguage`);
    expect(s.seen[0]!.headers["x-goog-api-key"]).toBeUndefined();
  });
  it("never sends a checking call without the thinking and output "
    + "limits",
    async () => {
      const s = scripted(() => reply);
      const m = marketingGeminiCouncilMember({ id: "gemini", http: s.http,
        relay: RELAY, job: "INT-council" });
      await m.ask({ ...ask(), phase: "review" });
      const g = JSON.parse(s.seen[0]!.body ?? "{}").generationConfig;
      expect(g.thinkingConfig.thinkingLevel).toBeTruthy();
      expect(g.maxOutputTokens).toBeGreaterThan(0);
    });
  it("keeps default thinking for creative rounds, limits it for checks",
    async () => {
      const s = scripted(() => reply);
      const m = marketingGeminiCouncilMember({ id: "gemini", http: s.http,
        relay: RELAY, job: "INT-council" });
      for (const phase of ["brainstorm", "draft", "review", "distinct",
        "bench"] as const) {
        await m.ask({ ...ask(), phase });
      }
      const got = s.seen.map((q) => JSON.parse(q.body ?? "{}")
        .generationConfig.thinkingConfig?.thinkingLevel);
      expect(got).toEqual([undefined, undefined, "low", "low", "low"]);
    });
  it("asks again on a 5xx only when the run's budget says so", async () => {
    const mk = () => {
      const s = scripted(() => json(524, {}));
      const m = marketingGeminiCouncilMember({ id: "gemini", http: s.http,
        relay: RELAY, job: "INT-council" });
      return { s, m };
    };
    const none = mk();
    await expect(none.m.ask({ ...ask(), phase: "floor-guideline",
      retry: () => false })).rejects.toThrow();
    expect(none.s.seen).toHaveLength(1);
    const yes = mk();
    await expect(yes.m.ask({ ...ask(), phase: "review" }))
      .rejects.toThrow();
    expect(yes.s.seen).toHaveLength(2);
  });
  it("limits a floor-guideline call's thinking and its answer", async () => {
    const s = scripted(() => reply);
    const m = marketingGeminiCouncilMember({ id: "gemini", http: s.http,
      relay: RELAY, job: "INT-council" });
    await m.ask({ ...ask(), phase: "floor-guideline",
      maxOutputTokens: 7000 });
    const g = JSON.parse(s.seen[0]!.body ?? "{}").generationConfig;
    expect(g.thinkingConfig.thinkingLevel).toBe("low");
    expect(g.maxOutputTokens).toBe(7000);
  });
  it("throws with the provider's words when no answer comes", async () => {
    const s = scripted(() => json(401, {}));
    const m = marketingGeminiCouncilMember({ id: "gemini", http: s.http,
      relay: RELAY, job: "INT-council" });
    await expect(m.ask(ask())).rejects.toThrow(/did not accept the key/);
  });
  it("does not call once the council has run out of time", async () => {
    const s = scripted(() => reply);
    const m = marketingGeminiCouncilMember({ id: "gemini", http: s.http,
      relay: RELAY, job: "INT-council" });
    const ctl = new AbortController();
    ctl.abort();
    await expect(m.ask(ask(ctl.signal))).rejects.toThrow(/ran out of time/);
    expect(s.seen).toHaveLength(0);
  });
});

describe("a gateway timeout", () => {
  it("is asked again once, and the second answer is used", async () => {
    let n = 0;
    const s = scripted(() => (n += 1) === 1 ? json(524, {}) : reply);
    const m = marketingGeminiCouncilMember({ id: "gemini", http: s.http,
      relay: RELAY, job: "INT-council" });
    const a = await m.ask(ask());
    expect(a.text).toBe('{"ok":true}');
    expect(s.seen).toHaveLength(2);
  });
  it("is not asked a third time", async () => {
    const s = scripted(() => json(524, {}));
    const m = marketingGeminiCouncilMember({ id: "gemini", http: s.http,
      relay: RELAY, job: "INT-council" });
    await expect(m.ask(ask())).rejects.toThrow(/524/);
    expect(s.seen).toHaveLength(2);
  });
  it("is not asked again for a refused key", async () => {
    const s = scripted(() => json(401, {}));
    const m = marketingGeminiCouncilMember({ id: "gemini", http: s.http,
      relay: RELAY, job: "INT-council" });
    await expect(m.ask(ask())).rejects.toThrow();
    expect(s.seen).toHaveLength(1);
  });
  it("says its worst case: the whole prompt and the phase's ceiling",
    () => {
      const m = marketingGeminiCouncilMember({ id: "gemini",
        http: scripted(() => reply).http, relay: RELAY, job: "INT-council" });
      // 4000 characters = 1000 tokens at 3 micros; the draft ceiling out
      expect(m.worstAskUsd?.("draft", 4000)).toBeCloseTo(
        (1000 * 3 + 17646 * 15) / 1e6, 9);
      expect(m.worstAskUsd?.("bench", 4000)).toBeCloseTo(
        (1000 * 3 + 930 * 15) / 1e6, 9);
    });
  it("retries a 5xx once, only when the council allows it", async () => {
    const mk = () => { let n = 0; return scripted(() => (n += 1) === 1
      ? json(502, { error: { message: "bad gateway" } }) : reply); };
    const base = { phase: "draft" as const, system: "r", prompt: "q",
      signal: new AbortController().signal };
    const yes = mk();
    const m1 = marketingGeminiCouncilMember({ id: "g", http: yes.http,
      relay: RELAY, job: "INT-council" });
    await m1.ask({ ...base, retry: () => true });
    expect(yes.seen).toHaveLength(2);
    const no = mk();
    const m2 = marketingGeminiCouncilMember({ id: "g", http: no.http,
      relay: RELAY, job: "INT-council" });
    await expect(m2.ask({ ...base, retry: () => false })).rejects.toThrow();
    expect(no.seen).toHaveLength(1);
    const none = mk();
    const m3 = marketingGeminiCouncilMember({ id: "g", http: none.http,
      relay: RELAY, job: "INT-council" });
    await expect(m3.ask(base)).rejects.toThrow();
    expect(none.seen).toHaveLength(1);
  });
});

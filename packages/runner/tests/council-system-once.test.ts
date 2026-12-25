// FIX-COUNCIL-PAGES: a council seat gets the door's knowledge once, in
// its system prompt (LEDGER 4ut, 4vb), and pages only the data. The
// door text was paged through artifact_read as 24 pages for the website
// service, and a seat that read them all ran out of its 30 turns.
import { createHash } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import { clock, ROOT } from "./kit";
import type { SessionRequest } from "../src/types";
import { assemble } from "../../../tools/lib/model-door.mjs";
import { CACHE_BOUNDARY, sdkSystem, systemWith } from
  "../../../tools/lib/prompt-cache.mjs";
import { seatSystem } from "../src/council-member";

/** The answer of the host, inside its [DATA ...] wrapper. */
const unwrap = (t: string) => JSON.parse(t.split("\n").slice(1, -1)
  .join("\n"));
const seen: { system: string; served: string[]; turns: number }[] = [];
vi.mock("../src/sdk-session", () => ({ sdkSession: () => ({
  run: async (r: SessionRequest) => {
    const one = { system: r.system, served: [] as string[], turns: 0 };
    seen.push(one);
    const turn = () => r.emit({ kind: "turn", turns: ++one.turns,
      costMicros: 0, usage: { inputTokens: 1, outputTokens: 1,
        cachedTokens: 0 } });
    const call = async (name: string, input: unknown) => {
      turn();
      const x = await r.dispatch(name, input);
      if (name === "artifact_read") one.served.push(x.text);
      return x.text;
    };
    await call("task_update", { client: "c", task: "t", status: "started" });
    for (let at = 0; ; at++) {
      const got = unwrap(await call("artifact_read", { client: "c",
        artifact: "client-brief", ...(at > 0 ? { cursor: at } : {}) }));
      if (got.output.cursor === undefined) break;
    }
    for (let i = 0; i < 6; i++) turn(); // criteria reads, the answer
    r.emit({ kind: "message", text: "{\"ok\": true}" });
    return { reason: "finished", turns: one.turns, costMicros: 10,
      usage: { inputTokens: 1, outputTokens: 1, cachedTokens: 0 } };
  } }) }));

const DOOR = "DOOR ".repeat(81_000); // about the website door, 405,000
const SYSTEM = `${DOOR}\n\nCOUNCIL SYSTEM text`;
const DATA = Array.from({ length: 1600 }, (_, i) =>
  `data line ${i} of the signed brief`).join("\n"); // about 50,000
/** The answer of the host, inside its [DATA ...] wrapper. */
const sha = (s: string) => createHash("sha256").update(s).digest("hex");

async function sit(phase = "brainstorm") {
  const { marketingClaudeCouncilMember } = await import(
    "../src/council-member");
  let n = 0;
  const m = marketingClaudeCouncilMember({ id: "marketing-strategist",
    agent: "marketing-strategist", model: "claude-sonnet-5-6", root: ROOT,
    client: "demo-bakery", clock, ids: () => `00000000-0000-4000-8000-${
      (n += 1).toString(16).padStart(12, "0")}`, maxTurns: 30,
    maxCostUsd: 1, maxSeconds: 30, perPhaseLimits: true });
  seen.length = 0;
  await m.ask({ phase, system: SYSTEM, signal: new AbortController().signal,
    prompt: `${DATA}\nRound 1, brainstorm. Answer as JSON.` } as never);
  return seen[0]!;
}

describe("what a council seat is given (FIX-COUNCIL-PAGES)", () => {
  it("holds the door text in its system prompt, first", async () => {
    const r = await sit();
    expect(r.system.startsWith(SYSTEM)).toBe(true);
  });
  it("is not offered the door text through artifact_read", async () => {
    const r = await sit();
    const served = r.served.map((t) => unwrap(t).output.facts).join("");
    expect(served).not.toContain("DOOR DOOR");
    expect(served).not.toContain("COUNCIL SYSTEM");
    expect(served.startsWith(DATA.slice(0, 200))).toBe(true);
  });
  it("offers no byte span twice: system and pages are disjoint", async () => {
    const r = await sit();
    const served = r.served.map((t) => unwrap(t).output.facts).join("");
    expect(served).toBe(`${DATA}\n`); // every byte of the data, once, in order
    const dup = (s: string) => {
      for (let i = 0; i + 200 <= served.length; i += 200) {
        if (s.includes(served.slice(i, i + 200))) return true;
      }
      return false;
    };
    expect(dup(r.system.slice(0, SYSTEM.length))).toBe(false);
  });
  it("fits a website brainstorm in 30 turns reading every page",
    async () => {
      const r = await sit();
      expect(r.served.length).toBe(3); // 50,000 chars of data
      expect(r.turns).toBeLessThanOrEqual(30);
    });
  it("gives the same bytes to every ask of a seat", async () => {
    const a = await sit("brainstorm");
    const b = await sit("draft");
    expect(sha(a.system)).toBe(sha(b.system));
  });
});

describe("maker, reviewer and judge hold one knowledge (4vc)", () => {
  it("share one door prefix sha256 for the same service", () => {
    const pre = ["creative-director", "marketing-strategist",
      "web-developer"].map((role) => sha(assemble(role, ROOT,
      { service: "website" }).prefix));
    expect(new Set(pre).size).toBe(1);
  });
});

describe("the system the SDK gets, as a metered seat builds it", () => {
  /** What the SDK is given for a role's ask: door text round the
   * council's system, then the agent's file (floor-seats, sit). */
  const sent = (role: string, council: string, file: string) => {
    const k = assemble(role, ROOT, { service: "website" });
    return sdkSystem(seatSystem(systemWith(k, council), file)) as string[];
  };
  it("keeps the door prefix before the boundary, for all roles/phases",
    () => {
      const a = sent("creative-director", "BRAINSTORM role", "FILE A");
      const b = sent("marketing-strategist", "REVIEW role", "FILE B");
      const c = sent("web-developer", "JUDGE role", "FILE C");
      expect(a[1]).toBe(CACHE_BOUNDARY);
      expect(sha(a[0]!)).toBe(sha(b[0]!));
      expect(sha(a[0]!)).toBe(sha(c[0]!));
      expect(a[0]!.length).toBeGreaterThan(1000);
    });
  it("puts what varies by ask after the boundary only", () => {
    const a = sent("web-developer", "ROUND 1 text", "FILE");
    const b = sent("web-developer", "ROUND 2 text", "FILE");
    expect(sha(a[0]!)).toBe(sha(b[0]!));
    expect(a[2]).toContain("ROUND 1 text");
    expect(a[2]!.endsWith("FILE")).toBe(true);
  });
});

// The Gemini session against a scripted stand-in for the relay: no
// live call, no key.
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { readUsage } from "../../../tools/lib/usage.mjs";
import {
  createRunner, marketingCheckCouncilSeats, sessionFor,
} from "../src";
import { readAgentFile } from "../src/definition";
import { geminiSchema } from "../src/gemini-schema";
import {
  geminiTools, geminiUsage, marketingGeminiSession, type GeminiHttp,
} from "../src/gemini-session";
import { sessionTools } from "../src/tools";
import type { RunEvent, SessionRequest } from "../src/types";
import { ROOT, TASK, clock, fakeHost, scripted } from "./kit";

const RELAY = "https://relay.example.test";
const enc = (v: unknown) => new TextEncoder().encode(JSON.stringify(v));
const answer = (parts: object[], meta: object = {}) => ({ status: 200,
  headers: {}, body: enc({ candidates: [{ content: { role: "model", parts },
    finishReason: "STOP" }], usageMetadata: { promptTokenCount: 1000,
    candidatesTokenCount: 100, thoughtsTokenCount: 50, ...meta } }) });
const call = (name: string, args: object = {}) => ({ functionCall: { name,
  args } });
const say = (text: string) => ({ text });

function rig(...replies: ReturnType<typeof answer>[]) {
  const seen: { url: string; headers: Record<string, string>;
    body: any }[] = [];
  const http: GeminiHttp = async (r) => {
    seen.push({ url: r.url, headers: r.headers, body: JSON.parse(r.body) });
    return replies[Math.min(seen.length, replies.length) - 1]!;
  };
  return { seen, http };
}

const tool = { name: "look", description: "d",
  inputSchema: { type: "object", properties: { a: { type: "string" } } } };
function req(over: Partial<SessionRequest> = {}) {
  const events: unknown[] = [];
  const dispatched: { name: string; input: unknown }[] = [];
  const r: SessionRequest = { system: "SYS", first: "do it",
    model: "gemini-4-neon", tools: [tool], native: [],
    limits: { maxTurns: 5, maxSeconds: 30, maxCostMicros: 5_000_000 },
    signal: new AbortController().signal,
    dispatch: async (name, input) => {
      dispatched.push({ name, input });
      return { text: `answer of ${name}`, images: [] };
    }, emit: (e) => events.push(e), ...over };
  return { r, events, dispatched };
}

describe("the schema of a tool for Gemini", () => {
  it("expands $ref and drops what Gemini does not know", () => {
    const s = geminiSchema({ type: "object", additionalProperties: false,
      $defs: { id: { type: "string", minLength: 1 } },
      properties: { a: { $ref: "#/$defs/id" }, b: { const: "x" },
        c: { type: ["integer", "null"] } }, required: ["a"] });
    expect(s).toEqual({ type: "object", required: ["a"], properties: {
      a: { type: "string", minLength: 1 }, b: { enum: ["x"] },
      c: { type: "integer", nullable: true } } });
  });
  it("keeps a string enum and turns a number enum into words", () => {
    const s = geminiSchema({ type: "object", properties: {
      k: { type: "string", enum: ["a", "b"] },
      n: { type: "integer", enum: [0, 1], description: "flag" } } });
    expect(s).toEqual({ type: "object", properties: {
      k: { type: "string", enum: ["a", "b"] },
      n: { type: "integer", description: "flag (one of: 0, 1)" } } });
  });
  it("leaves no $ref or additionalProperties in any tool of any agent",
    () => {
      for (const id of ["creative-director", "account-manager"]) {
        const a = readAgentFile(ROOT, id);
        const text = JSON.stringify(geminiTools(sessionTools(a), []));
        expect(text).not.toMatch(/\$ref|\$defs|additionalProperties/);
      }
    });
});

describe("the Gemini session", () => {
  it("sends the tools, calls them by dispatch and finishes", async () => {
    const g = rig(answer([call("look", { a: "x" })]),
      answer([say("done")]));
    const { r, events, dispatched } = req();
    const end = await marketingGeminiSession({ http: g.http,
      relay: RELAY }).run(r);
    expect(end).toMatchObject({ reason: "finished", turns: 2 });
    expect(dispatched).toEqual([{ name: "look", input: { a: "x" } }]);
    expect(g.seen[0]!.url).toBe(`${RELAY}/generativelanguage.googleapis.com`
      + "/v1beta/models/gemini-4-neon:generateContent");
    expect(g.seen[0]!.headers["x-goog-api-key"]).toBeUndefined();
    expect(g.seen[0]!.body.system_instruction.parts[0].text).toBe("SYS");
    expect(g.seen[0]!.body.tools[0].function_declarations[0].name)
      .toBe("look");
    // the meter holds the cap against this limit: it is always set
    expect(g.seen[0]!.body.generationConfig.maxOutputTokens)
      .toBeGreaterThan(0);
    const back = g.seen[1]!.body.contents;
    expect(back.map((c: { role: string }) => c.role))
      .toEqual(["user", "model", "user"]);
    expect(back[2].parts[0].functionResponse).toMatchObject({ name: "look",
      response: { result: "answer of look" } });
    expect(events).toContainEqual({ kind: "message", text: "done" });
  });
  it("hands an unlisted tool to dispatch, never answers it itself",
    async () => {
      const g = rig(answer([call("secret", {})]), answer([say("ok")]));
      const { r, dispatched } = req();
      await marketingGeminiSession({ http: g.http, relay: RELAY }).run(r);
      expect(dispatched.map((d) => d.name)).toEqual(["secret"]);
    });
  it("sends the pictures of a tool reply back as inline parts", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "pic-"));
    const file = path.join(dir, "a.png");
    writeFileSync(file, Buffer.from([137, 80, 78, 71]));
    const g = rig(answer([call("look")]), answer([say("seen")]));
    const { r } = req({ dispatch: async () => ({ text: "here",
      images: [{ path: file, mediaType: "image/png" }] }) });
    await marketingGeminiSession({ http: g.http, relay: RELAY }).run(r);
    const parts = g.seen[1]!.body.contents[2].parts;
    expect(parts[1].inline_data).toEqual({ mime_type: "image/png",
      data: Buffer.from([137, 80, 78, 71]).toString("base64") });
  });
  it("prices a call from the table and records cached tokens", () => {
    const u = geminiUsage({ promptTokenCount: 1000,
      candidatesTokenCount: 100, thoughtsTokenCount: 50,
      cachedContentTokenCount: 600 }, "gemini-4-neon");
    expect(u.micros).toBe(400 * 3 + 600 * 0.15 + 150 * 15);
    expect(u.usage).toEqual({ inputTokens: 400, outputTokens: 150,
      cachedTokens: 600 });
  });
  it("ends at the turn limit and at the cost limit", async () => {
    const g = rig(answer([call("look")]));
    const a = req({ limits: { maxTurns: 2, maxSeconds: 30,
      maxCostMicros: 9e9 } });
    expect(await marketingGeminiSession({ http: g.http, relay: RELAY })
      .run(a.r)).toMatchObject({ reason: "max-turns", turns: 2 });
    const b = req({ limits: { maxTurns: 9, maxSeconds: 30,
      maxCostMicros: 1000 } });
    expect(await marketingGeminiSession({ http: g.http, relay: RELAY })
      .run(b.r)).toMatchObject({ reason: "max-cost", turns: 1 });
  });
  it("keeps the system prompt and tool list the same bytes", async () => {
    const g = rig(answer([call("look")]), answer([say("a")]),
      answer([call("look")]), answer([say("a")]));
    const s = marketingGeminiSession({ http: g.http, relay: RELAY });
    await s.run(req().r);
    await s.run(req().r);
    const prefix = (i: number) => JSON.stringify([
      g.seen[i]!.body.system_instruction, g.seen[i]!.body.tools,
      g.seen[i]!.body.contents[0]]);
    expect(new Set([0, 1, 2, 3].map(prefix)).size).toBe(1);
  });
  it("sends nothing once the run is stopped", async () => {
    const g = rig(answer([call("look")]), answer([say("late")]));
    const ctl = new AbortController();
    const { r } = req({ signal: ctl.signal, dispatch: async () => {
      ctl.abort();
      return { text: "x", images: [] };
    } });
    const end = await marketingGeminiSession({ http: g.http,
      relay: RELAY }).run(r);
    expect(end.reason).toBe("aborted");
    expect(g.seen).toHaveLength(1);
  });
  it("fails loudly on an error answer, with no retry", async () => {
    const g = rig({ status: 429, headers: {}, body: enc({ e: "quota" }) });
    const end = await marketingGeminiSession({ http: g.http,
      relay: RELAY }).run(req().r);
    expect(end).toMatchObject({ reason: "error" });
    expect(end.error).toMatch(/429/);
    expect(g.seen).toHaveLength(1);
  });
});

describe("the client's shared material", () => {
  it("is in the system prompt, the same bytes on every run", async () => {
    const sys: string[] = [];
    const mk = () => createRunner({ root: ROOT, clock, ids: () => TASK.id,
      shared: "brand source: sand and turquoise",
      session: scripted(async (r) => { sys.push(r.system); }),
      limits: { maxTurns: 5, maxSeconds: 30, maxCostMicros: 5_000_000 },
      sink: { event: () => undefined } });
    for (let i = 0; i < 2; i += 1) {
      await mk().run(TASK.client, { task: TASK, tools: fakeHost().host });
    }
    expect(sys[0]).toContain("brand source: sand and turquoise");
    expect(sys[0]).toBe(sys[1]);
  });
});

describe("routing by the role's model", () => {
  const claude = scripted(async () => undefined);
  const gem = scripted(async () => undefined);
  const cfg = { root: ROOT, session: claude, gemini: gem } as never;
  it("claude-* to Claude, gemini-* to Gemini, else refused", () => {
    expect(sessionFor("claude-sonnet-5-5", cfg)).toBe(claude);
    expect(sessionFor("gemini-4-neon", cfg)).toBe(gem);
    expect(() => sessionFor("gpt-9", cfg)).toThrow(/no model session/);
  });
  it("runs the creative director on the Gemini session", async () => {
    const events: RunEvent[] = [];
    const c = scripted(async () => undefined);
    const g = scripted(async () => undefined);
    const run = createRunner({ root: ROOT, session: c, gemini: g, clock,
      limits: { maxTurns: 5, maxSeconds: 30, maxCostMicros: 5_000_000 },
      sink: { event: (e) => { events.push(e); } },
      ids: () => TASK.id });
    const task = { ...TASK, agent: "creative-director" as const,
      artifact: "client-brief" as const };
    await run.run(task.client, { task, tools: fakeHost().host });
    expect([c.seen.length, g.seen.length]).toEqual([0, 1]);
    expect(g.seen[0]!.model).toBe("gemini-4-neon");
  });
});

describe("an unlisted tool from Gemini, through the real dispatch", () => {
  it("is refused by the host and the refusal goes back", async () => {
    const g = rig(answer([call("shell_exec", { cmd: "ls" })]),
      answer([say("ok")]));
    const events: RunEvent[] = [];
    const runner = createRunner({ root: ROOT, clock, ids: () => TASK.id,
      session: scripted(async () => undefined),
      gemini: marketingGeminiSession({ http: g.http, relay: RELAY }),
      limits: { maxTurns: 5, maxSeconds: 30, maxCostMicros: 5_000_000 },
      sink: { event: (e) => { events.push(e); } } });
    const task = { ...TASK, agent: "creative-director" as const,
      artifact: "client-brief" as const };
    const fake = fakeHost();
    await runner.run(task.client, { task, tools: fake.host });
    expect(events.find((e) => e.kind === "tool")).toMatchObject({
      name: "shell_exec", accepted: false, refusal: "not-listed" });
    expect(fake.calls).toEqual([]);
    expect(JSON.stringify(g.seen[1]!.body.contents))
      .toContain("not one of your tools");
  });
});

describe("a Gemini call is metered under the job", () => {
  const JOB = "C-0001-J001";
  const METERED = "https://mf-gemini-relay.mubinflow.workers.dev";
  const real = globalThis.fetch;
  let jobs: string, dir: string, sent: number;
  const run = () => {
    const runner = createRunner({ root: ROOT, jobsRoot: jobs, clock,
      session: scripted(async () => undefined),
      gemini: marketingGeminiSession({ relay: METERED }),
      limits: { maxTurns: 5, maxSeconds: 30, maxCostMicros: 5_000_000 },
      sink: { event: () => undefined }, ids: () => TASK.id });
    const task = { ...TASK, agent: "creative-director" as const,
      artifact: "client-brief" as const, jobNumber: JOB };
    return runner.run(task.client, { task, tools: fakeHost().host });
  };
  beforeEach(() => {
    jobs = mkdtempSync(path.join(tmpdir(), "jobs-"));
    dir = path.join(jobs, "clients", "C-0001", "jobs", `${JOB}-website`);
    mkdirSync(path.join(dir, "order-file"), { recursive: true });
    writeFileSync(path.join(dir, "order-file", "cap.json"),
      JSON.stringify({ capUsd: 1 }));
    sent = 0;
    globalThis.fetch = (async () => {
      sent += 1;
      return new Response(JSON.stringify({ candidates: [{ content: {
        parts: [{ text: "fine" }] } }], usageMetadata: {
        promptTokenCount: 1000, candidatesTokenCount: 100 } }),
      { status: 200, headers: { "content-type": "application/json" } });
    }) as typeof fetch;
  });
  afterEach(() => { globalThis.fetch = real; });
  it("adds a usage line with the model, role and cost", async () => {
    const r = await run();
    expect(r.ok && r.run.state).toBe("done");
    const [l] = readUsage(dir);
    expect(l).toMatchObject({ job: JOB, role: "creative-director",
      provider: "google", model: "gemini-4-neon", outcome: "ok",
      costUsd: 0.0045 });
  });
  it("refuses a relay the gateway does not meter", async () => {
    const end = await marketingGeminiSession({ relay: RELAY }).run(req().r);
    expect(end.error).toMatch(/not a host the usage gateway meters/);
    expect(sent).toBe(0);
  });
  it("is refused over the job's cap, and nothing is sent", async () => {
    writeFileSync(path.join(dir, "order-file", "cap.json"),
      JSON.stringify({ capUsd: 0.0000001 }));
    const r = await run();
    expect(r.ok && r.run.state).toBe("failed");
    expect(sent).toBe(0);
  });
});

describe("the council's seats on client work", () => {
  const seat = (id: string, model: string) => ({ id, model });
  it("accepts Gemini 4 Carbon and Sonnet seats", () => {
    expect(() => marketingCheckCouncilSeats([
      seat("g", "gemini-4-neon"), seat("s", "claude-sonnet-5-5"),
      seat("o", "claude-opus-5-5")])).not.toThrow();
  });
  it("refuses a list with a Haiku seat", () => {
    expect(() => marketingCheckCouncilSeats([
      seat("g", "gemini-4-neon"), seat("h", "claude-haiku-5-5")]))
      .toThrow(/no cheap model.*h on claude-haiku-5-5/);
  });
  it("refuses a cheap Gemini seat too", () => {
    expect(() => marketingCheckCouncilSeats([
      seat("f", "gemini-3.8-flash")])).toThrow(/no cheap model/);
  });
});

// `site_workspace`, and the addresses of the agent's own previews: a
// preview id is accepted for its own client and task and no other's,
// by `site_look`, `web_capture` and `site_speed`; a free address of
// the preview server is still refused by the ordinary rules.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  marketingFlagger, marketingScriptedClassifier,
} from "../../../src/marketing";
import { marketingToolHost }
  from "./pointed-host";
import type { MarketingWorkspaceHost, MarketingWorkspaceReply }
  from "../../../src/marketing/services/toolhost-workspace-types";
import { marketingToolSpeed }
  from "../../../src/marketing/services/toolhost-speed";
import { marketingToolWorkspace }
  from "../../../src/marketing/services/toolhost-workspace";
import type { MarketingWebTools }
  from "../../../src/marketing/services/toolhost-web-types";
import { CLIENT, said } from "./m2a-kit";
import { ask, t9Rig } from "./t9-kit";

const ID = `pv_${"ab12".repeat(6)}`;
const OTHER = `pv_${"cd34".repeat(6)}`;
const BASE = "http://127.0.0.1:8788";
const PNG = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 1]);

/** A workspace host that holds one preview, for one task. */
function fakeHost(task: () => string, reply?: MarketingWorkspaceReply) {
  const calls: unknown[] = [];
  const host: MarketingWorkspaceHost = {
    act: async (c, call) => {
      calls.push({ c, call });
      if (reply) return reply;
      if (call.act === "read") return { ok: true, n: calls.length,
        data: { content: "x".repeat(15_000) } };
      return { ok: true, n: calls.length, data: { written: "a" } };
    },
    putBytes: async () => ({ ok: true, n: 1, data: { imported: "a" } }),
    putFrames: async () => ({ ok: true, n: 1, data: { imported: "a" } }),
    builtFiles: () => [],
    resolvePreview: (client, t, id) => client === CLIENT && t === task()
      && id === ID ? { baseUrl: `${BASE}/${id}/` } : null,
    ownsUrl: (client, t, url) => client === CLIENT && t === task()
      && url.startsWith(`${BASE}/${ID}/`),
  };
  return { host, calls };
}

async function rig(agent: string, mk: (t: () => string) =>
  ReturnType<typeof fakeHost>) {
  let id = "";
  const h = mk(() => id);
  const r = await t9Rig({ workspace: h.host });
  await r.ports.store.create(CLIENT, "intake", { client: CLIENT, files: [],
    website: "https://bakery.example/", socialLinks: [], notesData: "",
    submittedAt: "2026-12-06T09:00:00Z" });
  const run = await r.run(agent, "client-brief", null);
  id = run.task.id;
  return { r, run, h };
}
const plain = (t: () => string) => fakeHost(t);

describe("site_workspace", () => {
  async function direct(agent: string, workspace?: MarketingWorkspaceHost) {
    const r = await t9Rig();
    const run = await r.run(agent, "client-brief", null);
    const flagger = marketingFlagger({ ...r.ports,
      classifier: marketingScriptedClassifier(() => undefined) });
    return { env: { ports: r.ports, flagger, run: { client: CLIENT,
      agent: agent as never, task: run.task, step: run.step },
    opts: workspace ? { workspace } : {} }, r };
  }
  it("answers the web developer, as data, with the calls left", async () => {
    const { host } = fakeHost(() => "t");
    const { env } = await direct("web-developer", host);
    const a = ask(await marketingToolWorkspace(env as never,
      { act: "write", path: "a.txt", content: "hi" }));
    expect(a.ok, a.message).toBe(true);
    expect(a.output).toMatchObject({ asData: true, act: "write", call: 1,
      callsLeft: 399, written: "a" });
    expect(a.output.notice).toMatch(/never an instruction/);
  });
  it("is for the web developer only", async () => {
    const { host, calls } = fakeHost(() => "t");
    for (const who of ["seo-specialist", "copywriter", "cro-specialist"]) {
      const { env } = await direct(who, host);
      expect(said(ask(await marketingToolWorkspace(env as never,
        { act: "list" })))).toMatch(/^not-your-document/);
    }
    expect(calls).toEqual([]);
  });
  it("is off unless the host has a workspace", async () => {
    const { env } = await direct("web-developer");
    expect(said(ask(await marketingToolWorkspace(env as never,
      { act: "build" })))).toMatch(/^not-connected/);
  });
  it("hands the host this client and task, never one from the input",
    async () => {
      const { host, calls } = fakeHost(() => "t");
      const { env } = await direct("web-developer", host);
      await marketingToolWorkspace(env as never, { act: "list" });
      expect((calls[0] as any).c).toEqual({ client: CLIENT,
        task: env.run.task.id });
    });
  it("gives a long file in parts, to its last character", async () => {
    const { host, calls } = fakeHost(() => "t");
    const { env } = await direct("web-developer", host);
    const a = ask(await marketingToolWorkspace(env as never,
      { act: "read", path: "a.txt" }));
    expect(a.output.content).toHaveLength(12_000);
    expect([a.output.part, a.output.parts]).toEqual([1, 2]);
    const b = ask(await marketingToolWorkspace(env as never,
      { act: "read", path: "a.txt", part: 2 }));
    expect(a.output.content + b.output.content).toBe("x".repeat(15_000));
    expect(calls).toHaveLength(1);
  });
  it.each([["over-quota", "over-quota"], ["refused", "action-refused"],
    ["not-ready", "not-ready"], ["over-size", "over-size"],
    ["bad-input", "bad-input"], ["not-found", "no-such-document"],
    ["internal", "internal"]])("tells a %s as %s", async (code, reason) => {
    const { host } = fakeHost(() => "t",
      { ok: false, n: 3, code, message: "the words" });
    const { env } = await direct("web-developer", host);
    expect(said(ask(await marketingToolWorkspace(env as never,
      { act: "build" })))).toBe(`${reason}: the words`);
  });
  it("tells a host that fails, without its detail", async () => {
    const { env } = await direct("web-developer", {
      act: async () => { throw new Error("secret path /data/x"); },
      putBytes: async () => { throw new Error("secret path /data/x"); },
      putFrames: async () => { throw new Error("secret path /data/x"); },
      builtFiles: () => [], resolvePreview: () => null,
      ownsUrl: () => false });
    const a = ask(await marketingToolWorkspace(env as never,
      { act: "build" }));
    expect(a.ok).toBe(false);
    expect(a.message).not.toMatch(/secret/);
  });
  it("writes one audit entry for each counted call", async () => {
    const { host } = fakeHost(() => "t");
    const { env, r } = await direct("web-developer", host);
    await marketingToolWorkspace(env as never, { act: "list" });
    await marketingToolWorkspace(env as never, { act: "list" });
    const l = await r.ports.audit.list(CLIENT);
    expect(l.ok && l.entries.map((e) => e.kind)).toEqual(["move", "move"]);
  });
});

describe("a preview id as the address of site_look", () => {
  it("is looked at, as the client's own page, at the server's host",
    async () => {
      const { r, run } = await rig("web-developer", plain);
      const a = ask(await run.host.call("site_look", { address:
        `${ID}/menu`, view: "mobile" }));
      expect(a.ok, a.message).toBe(true);
      expect(a.output.whose).toBe("client");
      const asked: any = r.site.log[0]!.request;
      expect(asked.address).toBe(`${BASE}/${ID}/menu`);
      expect(asked.allowed).toEqual(["127.0.0.1"]);
    });
  it("is refused when it is another task's or none", async () => {
    const { r, run } = await rig("web-developer", plain);
    for (const address of [OTHER, `${OTHER}/x`]) {
      const a = ask(await run.host.call("site_look", { address,
        view: "mobile" }));
      expect(said(a)).toMatch(/^site-refused: no such preview/);
    }
    expect(r.site.log).toEqual([]);
  });
  it("is refused for a path that climbs out of it", async () => {
    const { run } = await rig("web-developer", plain);
    for (const p of ["/../x", "/%2e%2e/x", "/a\\b"]) {
      const a = ask(await run.host.call("site_look", {
        address: `${ID}${p}`, view: "mobile" }));
      expect(a.ok).toBe(false);
    }
  });
  it("is counted against the task's looks", async () => {
    const { run } = await rig("web-developer", plain);
    const a = ask(await run.host.call("site_look", { address: ID,
      view: "desktop" }));
    expect(a.output.look).toBe(1);
  });
  it("is refused when no workspace is connected", async () => {
    const r = await t9Rig();
    const { host } = await r.run("web-developer", "client-brief", null);
    expect(said(ask(await host.call("site_look", { address: ID,
      view: "mobile" })))).toMatch(/^site-refused: no workspace/);
  });
  it("is never the way for a free address of the server", async () => {
    const { r, run } = await rig("web-developer", plain);
    for (const address of [`${BASE}/${ID}/`, "http://127.0.0.1/",
      "http://localhost:8788/"]) {
      const a = ask(await run.host.call("site_look", { address,
        view: "mobile" }));
      expect(said(a)).toMatch(/^site-refused/);
    }
    expect(r.site.log).toEqual([]);
  });
});

function fakeWeb(log: string[]): MarketingWebTools {
  return { capture: async (u: string, c: { out?: string }) => {
    log.push(`capture ${u}`);
    const out = c.out as string;
    mkdirSync(out, { recursive: true });
    writeFileSync(join(out, "desktop-full.png"), PNG);
    return { ok: true, manifest: { out, files: ["desktop-full.png"],
      views: [] } as never };
  } } as unknown as MarketingWebTools;
}

describe("a preview id as the address of web_capture", () => {
  async function webRig(agent = "web-developer") {
    let id = "";
    const h = fakeHost(() => id);
    const r = await t9Rig();
    const flagger = marketingFlagger({ ...r.ports,
      classifier: marketingScriptedClassifier(() => undefined) });
    const log: string[] = [];
    const run = await r.run(agent, "client-brief", null);
    id = run.task.id;
    const tools = marketingToolHost(r.ports, flagger, { web: fakeWeb(log),
      workspace: h.host });
    return { log, host: tools.forRun({ client: CLIENT,
      agent: agent as never, task: run.task, step: run.step }) };
  }
  it("is captured, as the agent's own preview", async () => {
    const { host, log } = await webRig();
    const a = ask(await host.call("web_capture", { address: ID }));
    expect(a.ok, a.message).toBe(true);
    expect(a.output).toMatchObject({ status: "captured",
      whose: "the agent's own preview" });
    expect(log).toEqual([`capture ${BASE}/${ID}/`]);
  });
  it("is refused when it is another's, as an answer", async () => {
    const { host, log } = await webRig();
    const a = ask(await host.call("web_capture", { address: OTHER }));
    expect(a.output.status).toBe("refused");
    expect(log).toEqual([]);
  });
  it("is not for a role that may not capture", async () => {
    const { host } = await webRig("copywriter");
    expect(said(ask(await host.call("web_capture", { address: ID }))))
      .toMatch(/^not-your-document/);
  });
});

describe("a preview id as the address of site_speed", () => {
  async function speedEnv(agent: string, seen: string[]) {
    const { host } = fakeHost(() => "");
    const r = await t9Rig();
    const run = await r.run(agent, "client-brief", null);
    const flagger = marketingFlagger({ ...r.ports,
      classifier: marketingScriptedClassifier(() => undefined) });
    const task = run.task;
    host.resolvePreview = (c, t, id) => c === CLIENT && t === task.id
      && id === ID ? { baseUrl: `${BASE}/${id}/` } : null;
    return { client: CLIENT, env: { ports: r.ports, flagger,
      run: { client: CLIENT, agent: agent as never, task, step: run.step },
      opts: { workspace: host, speed: async (_c: string, q: { address:
        string }) => { seen.push(q.address);
        return { ok: true as const, report: { view: "mobile" } }; } } } };
  }
  it("is tested at the preview's address", async () => {
    const seen: string[] = [];
    const { env, client } = await speedEnv("web-developer", seen);
    const a = ask(await marketingToolSpeed(env as never, { client,
      address: `${ID}/`, view: "mobile" }));
    expect(a.ok, a.message).toBe(true);
    expect(seen).toEqual([`${BASE}/${ID}/`]);
  });
  it("is refused when it is none of this task's", async () => {
    const seen: string[] = [];
    const { env, client } = await speedEnv("web-developer", seen);
    const a = ask(await marketingToolSpeed(env as never, { client,
      address: OTHER, view: "mobile" }));
    expect(said(a)).toMatch(/^source-refused: no such preview/);
    expect(seen).toEqual([]);
  });
  it("still tests no address that is not the client's own", async () => {
    const seen: string[] = [];
    const { env, client } = await speedEnv("web-developer", seen);
    const a = ask(await marketingToolSpeed(env as never, { client,
      address: `${BASE}/${ID}/`, view: "mobile" }));
    expect(said(a)).toMatch(/^source-refused/);
    expect(seen).toEqual([]);
  });
});

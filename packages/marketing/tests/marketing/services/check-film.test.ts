import { describe, expect, it } from "vitest";
import {
  marketingFlagger, marketingScriptedClassifier, marketingTaskId,
  marketingTodoOf,
} from "../../../src/marketing";
import type {
  MarketingFilmAsk, MarketingFilmPort,
} from "../../../src/marketing";
import type { MarketingStep } from "@payroll/engine/marketing";
import {
  marketingToolCheck,
} from "../../../src/marketing/services/toolhost-check";
import type { MarketingToolEnv }
  from "../../../src/marketing/services/toolhost-types";
import type { SiteCheckRun } from "@payroll/marketing-site-check";
import { CLIENT, PERIOD, m2aRig } from "./m2a-kit";

const ask = (a: unknown) => a as { ok: boolean; message: string;
  output?: any };
const BYTES = new Uint8Array([1, 2, 3, 4]);
const RUN: SiteCheckRun = { checks: [{ id: "overflow", status: "PASS",
  evidence: "none", never: ["L8"] }], pictures: [], frames: [], notes: [] };

type Made = { gpu: boolean; renderer: string };
function port(made: Made = { gpu: true, renderer: "NVIDIA L4" },
  over: Partial<MarketingFilmPort> = {}) {
  const asks: MarketingFilmAsk[] = [];
  const packs: string[] = [];
  const p: MarketingFilmPort = {
    pack: async (_c, _t, id) => { packs.push(id);
      return { ok: true, tgz: BYTES }; },
    film: async (a) => { asks.push(a);
      return { ok: true, video: BYTES, frames: [BYTES, BYTES],
        seconds: a.seconds, ...made }; },
    ...over };
  return { p, asks, packs };
}

async function rig(film?: MarketingFilmPort) {
  const r = await m2aRig();
  const w = await r.ports.store.create(CLIENT, "intake", { client: CLIENT,
    files: [], website: "https://bakery.example/", socialLinks: [],
    notesData: "", submittedAt: "2026-12-06T09:00:00Z" });
  if (!w.ok) throw new Error(w.message);
  const flagger = marketingFlagger({ ...r.ports,
    classifier: marketingScriptedClassifier(() => undefined) });
  const agent = "web-developer";
  const step = { kind: "start", artifact: "client-brief", version: 1,
    period: PERIOD, by: agent } as MarketingStep;
  const now = await r.ports.clock.now();
  const task = { id: marketingTaskId(CLIENT, step), client: CLIENT,
    agent: agent as never, artifact: "client-brief" as never,
    step: "start", version: 1, todo: marketingTodoOf(step),
    builtFrom: [], period: PERIOD, state: "running" as const,
    createdAt: now.ok ? now.instant : "2026-12-06T09:00:00.000Z" };
  await r.ports.store.create(CLIENT, "task", task);
  const host = { resolvePreview: async () => ({ ok: true as const,
    baseUrl: "http://127.0.0.1:4100/" }), run: async () => RUN };
  const ports = film ? { ...r.ports, film } : r.ports;
  const env = { ports, flagger, opts: { check: host },
    run: { client: CLIENT, agent: agent as never, task, step } };
  return { r, env: env as unknown as MarketingToolEnv };
}

const REF = "https://award.example/";
const gpuCheck = (a: { output?: any }) => a.output.checks
  .find((c: { id: string }) => c.id === "film-gpu");

describe("site_check film", () => {
  it("films a preview at both sizes and a reference, and keeps them",
    async () => {
      const { p, asks, packs } = port();
      const { r, env } = await rig(p);
      const a = ask(await marketingToolCheck(env, { preview: "pv_abc1",
        film: { references: [REF] } }));
      expect(a.ok).toBe(true);
      expect(packs).toEqual(["pv_abc1"]);
      expect(asks.map((x) => [x.width, x.height, x.seconds, x.frames,
        x.site ? "site" : x.url])).toEqual([[1440, 900, 12, 8, "site"],
        [390, 844, 12, 8, "site"], [1440, 900, 12, 8, REF]]);
      const f = a.output.films;
      expect(f.map((x: any) => [x.target, x.width, x.gpu]))
        .toEqual([["page", 1440, true], ["page", 390, true],
          ["reference", 1440, true]]);
      expect(f[0].frames).toHaveLength(2);
      expect((await r.ports.files.read(CLIENT, f[0].ref)).ok).toBe(true);
      expect((await r.ports.files.read(CLIENT, f[0].frames[1])).ok)
        .toBe(true);
      expect(gpuCheck(a).status).toBe("PASS");
      expect(a.output.checks[0].id).toBe("overflow");
    });

  it("films an own site by its address, not by a pack", async () => {
    const { p, asks, packs } = port();
    const { env } = await rig(p);
    const a = ask(await marketingToolCheck(env, { film: {},
      address: "https://www.bakery.example/menu" }));
    expect(packs).toHaveLength(0);
    expect(asks.map((x) => x.url)).toEqual(
      ["https://www.bakery.example/menu", "https://www.bakery.example/menu"]);
    expect(a.output.films).toHaveLength(2);
  });

  it("fails film-gpu when the renderer is software", async () => {
    const { p } = port({ gpu: false, renderer: "SwiftShader" });
    const { env } = await rig(p);
    const a = ask(await marketingToolCheck(env,
      { preview: "pv_abc1", film: {} }));
    expect(a.ok).toBe(true);
    expect(gpuCheck(a).status).toBe("FAIL");
    expect(gpuCheck(a).evidence).toMatch(/SwiftShader/);
    expect(a.output.films).toHaveLength(2);
  });

  it("says not configured, with no films, and keeps the checks",
    async () => {
      const { env } = await rig(undefined);
      const a = ask(await marketingToolCheck(env,
        { preview: "pv_abc1", film: {} }));
      expect(a.ok).toBe(true);
      expect(a.output.films).toEqual([]);
      expect(gpuCheck(a).status).toBe("FAIL");
      expect(a.output.notes.join(" ")).toMatch(/no film studio/);
      expect(a.output.checks[0].id).toBe("overflow");
    });

  it("notes a pack that is too big and still films the references",
    async () => {
      const { p, asks } = port(undefined, { pack: async () => ({ ok: false,
        code: "too-big", message: "9 MB" }) });
      const { env } = await rig(p);
      const a = ask(await marketingToolCheck(env, { preview: "pv_abc1",
        film: { references: [REF] } }));
      expect(a.ok).toBe(true);
      expect(asks).toHaveLength(1);
      expect(a.output.films).toHaveLength(1);
      expect(a.output.notes.join(" ")).toMatch(/too-big/);
      expect(gpuCheck(a).status).toBe("FAIL");
    });

  it("refuses a reference that is not https, with a note", async () => {
    const { p, asks } = port();
    const { env } = await rig(p);
    const a = ask(await marketingToolCheck(env, { preview: "pv_abc1",
      film: { references: ["http://plain.example/",
        "https://user:pw@login.example/", "ftp://x.example/"] } }));
    expect(a.ok).toBe(true);
    expect(asks).toHaveLength(2);
    expect(a.output.films).toHaveLength(2);
    expect(a.output.notes.filter((n: string) => /refused/.test(n)))
      .toHaveLength(3);
    expect(gpuCheck(a).status).toBe("FAIL");
  });

  it("refuses private and local hosts as references", async () => {
    const { p, asks } = port();
    const { env } = await rig(p);
    const a = ask(await marketingToolCheck(env, { preview: "pv_abc1",
      film: { references: ["https://127.0.0.1/", "https://[::1]/",
        "https://169.254.169.254/"] } }));
    expect(asks).toHaveLength(2);
    expect(a.output.notes.filter((n: string) => /refused/.test(n)))
      .toHaveLength(3);
  });

  it("turns a throwing port into a note, never an error", async () => {
    const { p } = port(undefined, { film: async () => {
      throw new Error("studio down\nstack"); } });
    const { env } = await rig(p);
    const a = ask(await marketingToolCheck(env,
      { preview: "pv_abc1", film: {} }));
    expect(a.ok).toBe(true);
    expect(a.output.films).toEqual([]);
    expect(a.output.notes.join(" ")).toMatch(/studio down/);
    expect(a.output.checks[0].id).toBe("overflow");
    expect(gpuCheck(a).status).toBe("FAIL");
  });

  it("makes no film when none is asked", async () => {
    const { p, asks } = port();
    const { env } = await rig(p);
    const a = ask(await marketingToolCheck(env, { preview: "pv_abc1" }));
    expect(asks).toHaveLength(0);
    expect(a.output.films).toBeUndefined();
    expect(gpuCheck(a)).toBeUndefined();
  });

  it("stops filming only at the films guard of a task", async () => {
    const { p, asks } = port();
    const { env } = await rig(p);
    env.opts.films = 24;
    const film = { references: [REF, "https://b.example/",
      "https://c.example/"] };
    for (let k = 0; k < 4; k++) {
      expect(ask(await marketingToolCheck(env, { preview: "pv_abc1",
        film })).output.films).toHaveLength(5);
    }
    expect(asks).toHaveLength(20);
    const a = ask(await marketingToolCheck(env, { preview: "pv_abc1",
      film }));
    expect(a.ok).toBe(true);
    expect(a.output.films).toEqual([]);
    expect(a.output.notes.join(" ")).toMatch(/24 films/);
    expect(gpuCheck(a).status).toBe("FAIL");
    expect(asks).toHaveLength(20);
  });
});

describe("a film is let go only once it is kept", () => {
  const film = (stored: () => void): Partial<MarketingFilmPort> => ({
    film: async (a) => ({ ok: true as const, video: BYTES, frames: [],
      seconds: a.seconds, gpu: true, renderer: "L4", stored }) });

  it("after the store succeeds, and not when it fails", async () => {
    for (const [fails, want] of [[false, 2], [true, 0]] as const) {
      let released = 0;
      const { env } = await rig(port(undefined,
        film(() => { released++; })).p);
      if (fails) {
        env.ports.files.put = async () => ({ ok: false,
          code: "not-found", message: "full" }) as never;
      }
      await marketingToolCheck(env, { preview: "pv_abc1", film: {} });
      expect(released).toBe(want);
    }
  });
});

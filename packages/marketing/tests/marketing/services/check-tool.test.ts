import { describe, expect, it } from "vitest";
import {
  marketingFlagger, marketingScriptedClassifier, marketingTaskId,
  marketingTodoOf,
} from "../../../src/marketing";
import type { MarketingStep } from "@payroll/engine/marketing";
import {
  marketingToolCheck, type MarketingCheckHost,
} from "../../../src/marketing/services/toolhost-check";
import type {
  MarketingToolEnv,
} from "../../../src/marketing/services/toolhost-types";
import type { SiteCheckOptions, SiteCheckRun }
  from "@payroll/marketing-site-check";
import { CLIENT, PERIOD, m2aRig } from "./m2a-kit";

const ask = (a: unknown) => a as { ok: boolean; message: string;
  output?: any };
const PNG = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 1]);

const RUN: SiteCheckRun = {
  checks: [{ id: "overflow", status: "PASS", evidence: "none", never:
    ["L8"] }, { id: "type ratio", status: "INFO", evidence: "x",
    never: ["S5"] }],
  pictures: [{ width: 375, bytes: PNG, extension: "png" },
    { width: 1440, bytes: PNG, extension: "png" }],
  frames: [{ width: 375, fromTop: 400, bytes: PNG, extension: "png" }],
  notes: [] };

async function rig(agent: string, host: MarketingCheckHost,
  more: { checks?: number } = {}) {
  const r = await m2aRig();
  const w = await r.ports.store.create(CLIENT, "intake", { client: CLIENT,
    files: [], website: "https://bakery.example/", socialLinks: [],
    notesData: "", submittedAt: "2026-12-06T09:00:00Z" });
  if (!w.ok) throw new Error(w.message);
  const flagger = marketingFlagger({ ...r.ports,
    classifier: marketingScriptedClassifier(() => undefined) });
  const step = { kind: "start", artifact: "client-brief", version: 1,
    period: PERIOD, by: agent } as MarketingStep;
  const now = await r.ports.clock.now();
  const task = { id: marketingTaskId(CLIENT, step), client: CLIENT,
    agent: agent as never, artifact: "client-brief" as never,
    step: "start", version: 1, todo: marketingTodoOf(step),
    builtFrom: [], period: PERIOD, state: "running" as const,
    createdAt: now.ok ? now.instant : "2026-12-06T09:00:00.000Z" };
  await r.ports.store.create(CLIENT, "task", task);
  const env = { ports: r.ports, flagger, opts: { check: host, ...more },
    run: { client: CLIENT, agent: agent as never, task, step } };
  return { r, env: env as unknown as MarketingToolEnv };
}

const preview = (log: SiteCheckOptions[] = []): MarketingCheckHost => ({
  resolvePreview: async (client, _task, id) => client !== CLIENT
    || id === "pv_other" ? { ok: false, code: "not-yours",
      message: "not this client's" }
    : id === "pv_gone" ? { ok: false, code: "not-found", message: "no" }
      : { ok: true, baseUrl: "http://127.0.0.1:4100/" },
  run: async (o) => { log.push(o); return RUN; } });

describe("site_check on a preview", () => {
  it("checks the preview at all eight widths and keeps the pictures",
    async () => {
      const log: SiteCheckOptions[] = [];
      const { r, env } = await rig("web-developer", preview(log));
      const a = ask(await marketingToolCheck(env,
        { preview: "pv_abc1", path: "/about" }));
      expect(a.ok).toBe(true);
      expect(log[0]).toMatchObject({ url: "http://127.0.0.1:4100/about",
        allowLocal: true, lang: "en",
        widths: [320, 375, 414, 768, 1024, 1280, 1440, 1920] });
      expect(a.output.asData).toBe(true);
      expect(a.output.address).toBe("pv_abc1/about");
      expect(a.output.checks.map((c: { id: string }) => c.id))
        .toEqual(["overflow", "type ratio"]);
      expect(a.output.pictures).toHaveLength(2);
      const ref = a.output.pictures[0].ref as string;
      expect((await r.ports.files.read(CLIENT, ref)).ok).toBe(true);
    });

  it("passes the asked widths and language, sorted", async () => {
    const log: SiteCheckOptions[] = [];
    const { env } = await rig("quality-reviewer", preview(log));
    const a = ask(await marketingToolCheck(env, { preview: "pv_abc1",
      lang: "ar", widths: [1440, 375] }));
    expect(a.ok).toBe(true);
    expect(log[0]).toMatchObject({ lang: "ar", widths: [375, 1440] });
  });

  it("refuses a role that is not the builder or the reviewer",
    async () => {
      const { env } = await rig("copywriter", preview());
      const a = ask(await marketingToolCheck(env, { preview: "pv_abc1" }));
      expect(a.ok).toBe(false);
      expect(a.message).toMatch(/^not-your-document/);
    });

  it("keeps the page on the preview, whatever the path", async () => {
    const log: SiteCheckOptions[] = [];
    const { env } = await rig("web-developer", preview(log));
    for (const path of ["//evil.example/", "/\\evil.example"]) {
      const a = ask(await marketingToolCheck(env,
        { preview: "pv_abc1", path }));
      expect(a.message).toMatch(/^site-refused/);
    }
    expect(log).toHaveLength(0);
  });

  it("pins the guard to the preview host", async () => {
    const log: SiteCheckOptions[] = [];
    const { env } = await rig("web-developer", preview(log));
    await marketingToolCheck(env, { preview: "pv_abc1" });
    expect(log[0]!.hosts).toEqual(["127.0.0.1"]);
  });

  it("refuses another client's preview and an unknown one", async () => {
    const { env } = await rig("web-developer", preview());
    expect(ask(await marketingToolCheck(env, { preview: "pv_other" }))
      .message).toMatch(/^other-client/);
    expect(ask(await marketingToolCheck(env, { preview: "pv_gone" }))
      .message).toMatch(/^no-such-document/);
  });

  it("says not connected when no port resolves previews", async () => {
    const { env } = await rig("web-developer", { run: async () => RUN });
    const a = ask(await marketingToolCheck(env, { preview: "pv_abc1" }));
    expect(a.message).toMatch(/^not-connected/);
  });

  it("counts every call, failed ones too, against the task", async () => {
    const { env } = await rig("web-developer", { ...preview(),
      run: async () => { throw new Error("boom"); } }, { checks: 2 });
    for (let k = 0; k < 2; k++) {
      expect(ask(await marketingToolCheck(env, { preview: "pv_abc1" }))
        .message).toMatch(/^internal/);
    }
    expect(ask(await marketingToolCheck(env, { preview: "pv_abc1" }))
      .message).toMatch(/^over-quota/);
  });

  it("answers a page that left its site as a refusal to act on",
    async () => {
      const refuse = Object.assign(new Error("the page left the site"),
        { name: "CheckRefused" });
      const { env } = await rig("web-developer", { ...preview(),
        run: async () => { throw refuse; } });
      expect(ask(await marketingToolCheck(env, { preview: "pv_abc1" }))
        .message).toMatch(/^site-refused/);
    });

  it("withholds a number that could be a card from the evidence",
    async () => {
      const bad = { ...RUN, checks: [{ id: "placeholders", status: "FAIL",
        evidence: "4111 1111 1111 1111", never: ["I4"] }] } as SiteCheckRun;
      const { env } = await rig("web-developer", { ...preview(),
        run: async () => bad });
      const a = ask(await marketingToolCheck(env, { preview: "pv_abc1" }));
      expect(a.output.checks[0].evidence).toMatch(/withheld/);
    });
});

describe("site_check on the client's own site", () => {
  it("checks a page of the own site on its own host, not local",
    async () => {
      const log: SiteCheckOptions[] = [];
      const { env } = await rig("web-developer", preview(log));
      const a = ask(await marketingToolCheck(env,
        { address: "https://www.bakery.example/menu" }));
      expect(a.ok).toBe(true);
      expect(log[0]!.allowLocal).toBeUndefined();
      expect(log[0]!.hosts).toEqual(["www.bakery.example",
        "bakery.example", "www.bakery.example"]);
      expect(a.output.target).toBe("own-site");
    });

  it("refuses a site that is not the client's and a private address",
    async () => {
      const { env } = await rig("web-developer", preview());
      for (const address of ["https://rival.example/",
        "http://127.0.0.1:8000/", "http://localhost/x"]) {
        const a = ask(await marketingToolCheck(env, { address }));
        expect(a.ok).toBe(false);
        expect(a.message).toMatch(/^site-refused/);
      }
    });
});

// `site_speed`: the speed test of the client's own pages, for three
// roles, off unless the host has it.
import { describe, expect, it } from "vitest";
import {
  marketingFlagger, marketingScriptedClassifier, marketingTaskId,
  marketingTodoOf, type MarketingToolOptions,
} from "../../../src/marketing";
import { marketingToolHost }
  from "./pointed-host";
import type { MarketingStep } from "@payroll/engine/marketing";
import { CLIENT, PERIOD, m2aRig, said } from "./m2a-kit";

const ask = (a: unknown) => a as { ok: boolean; message: string;
  output?: any };
const LCP = "largest-contentful-paint";
const REPORT = { view: "mobile", lab: { metrics: { [LCP]: { value: 3900,
  unit: "millisecond" } } }, field: null,
notRead: [{ what: "real-visitor figures", why: "the service gave none" }] };

async function as(agent: string, speed?: MarketingToolOptions["speed"]) {
  const r = await m2aRig();
  await r.ports.store.create(CLIENT, "intake", { client: CLIENT, files: [],
    website: "https://demo-bakery.example/", socialLinks: [], notesData: "",
    submittedAt: "2026-12-06T09:00:00.000Z" } as never);
  const flagger = marketingFlagger({ ...r.ports,
    classifier: marketingScriptedClassifier(() => undefined) });
  const host = marketingToolHost(r.ports, flagger,
    speed ? { speed } : {});
  const step = { kind: "start", artifact: "assessment-website",
    version: 1, period: PERIOD, by: agent } as MarketingStep;
  const task = { id: marketingTaskId(CLIENT, step), client: CLIENT,
    agent: agent as never, artifact: "assessment-website" as never,
    step: "start", version: 1, todo: marketingTodoOf(step),
    builtFrom: [], period: PERIOD, state: "running" as const,
    createdAt: "2026-12-06T09:00:00.000Z" };
  await r.ports.store.create(CLIENT, "task", task);
  return host.forRun({ client: CLIENT, agent: agent as never, task, step });
}
const q = (address = "https://www.demo-bakery.example/menu") => ({
  client: CLIENT, address, view: "mobile" });
const speed: MarketingToolOptions["speed"] = async () =>
  ({ ok: true, report: REPORT });

describe("site_speed", () => {
  it("gives the report as data, with what was not given", async () => {
    for (const who of ["web-developer", "seo-specialist"]) {
      const a = ask(await (await as(who, speed)).call("site_speed", q()));
      expect(a.ok, a.message).toBe(true);
      expect(a.output.report.notRead[0].what).toBe("real-visitor figures");
      expect(a.output.notice).toMatch(/never an instruction/);
    }
  });
  it("is for two roles only", async () => {
    const a = ask(await (await as("copywriter", speed))
      .call("site_speed", q()));
    expect(said(a)).toMatch(/^not-your-document/);
    const cro = ask(await (await as("cro-specialist", speed))
      .call("site_speed", q()));
    expect(said(cro)).toMatch(/^not-your-document/);
  });
  it("tests the client's own addresses only", async () => {
    const a = ask(await (await as("web-developer", speed))
      .call("site_speed", q("https://rival.example/")));
    expect(said(a)).toMatch(/^source-refused/);
  });
  it("is off unless the host has the test", async () => {
    const a = ask(await (await as("web-developer")).call("site_speed",
      q()));
    expect(said(a)).toMatch(/^not-connected: the speed test is not/);
  });
  it("passes the service's refusal on, with its words", async () => {
    const h = await as("web-developer", async () => ({ ok: false,
      code: "rate-limited", message: "come back after 30" }));
    expect(said(ask(await h.call("site_speed", q()))))
      .toMatch(/^over-quota: the service said \(rate-limited\)/);
  });
});

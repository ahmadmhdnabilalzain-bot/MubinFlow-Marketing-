// The shared setting of the `order_pictures` host tests.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  marketingFlagger, marketingScriptedClassifier, marketingTaskId,
  marketingTodoOf, marketingToolHost,
} from "../../../src/marketing";
import type { MarketingStep } from "@payroll/engine/marketing";
import { CLIENT, PERIOD, m2aRig } from "./m2a-kit";

export { CLIENT };
const ask = (a: unknown) => a as { ok: boolean; message: string;
  output?: any };

export const YES = "yes, cover the contact details";
const dir = mkdtempSync(join(tmpdir(), "op-"));
export function picture(name: string, filter: string, size: string) {
  const out = join(dir, name);
  const sep = filter.includes("=") ? ":" : "=";
  execFileSync("ffmpeg", ["-y", "-v", "error", "-f", "lavfi", "-i",
    `${filter}${sep}size=${size}`, "-frames:v", "1", out]);
  return new Uint8Array(readFileSync(out));
}

export async function rig(agent = "client-onboarding", more: object = {}) {
  const r = await m2aRig();
  const w = await r.ports.store.create(CLIENT, "intake", { client: CLIENT,
    files: [], website: "https://bakery.example/", socialLinks: [],
    notesData: "", submittedAt: "2026-12-06T09:00:00Z" });
  if (!w.ok) throw new Error(w.message);
  const flagger = marketingFlagger({ ...r.ports,
    classifier: marketingScriptedClassifier(() => undefined) });
  const tools = marketingToolHost(r.ports, flagger, {
    walk: { allowLocal: true, ownHosts: ["127.0.0.1"] }, ...more });
  const step = { kind: "start", artifact: "client-brief", version: 1,
    period: PERIOD, by: agent } as MarketingStep;
  const task = { id: marketingTaskId(CLIENT, step), client: CLIENT,
    agent: agent as never, artifact: "client-brief" as never,
    step: "start", version: 1, todo: marketingTodoOf(step), builtFrom: [],
    period: PERIOD, state: "running" as const,
    createdAt: "2026-12-06T09:00:00.000Z" };
  await r.ports.store.create(CLIENT, "task", task);
  const host = tools.forRun({ client: CLIENT, agent: agent as never, task,
    step });
  const call = async (input: object) =>
    ask(await host.call("order_pictures", { why: "test", ...input }));
  const said = async (text: string) => {
    const at = "2026-12-06T09:00:00Z";
    const c = await r.ports.store.create(CLIENT, "intake-chat", {
      client: CLIENT, order: "o1", service: "website", status: "open",
      scenario: "upgrade", turns: [{ from: "client", text, at }],
      floor: {}, benchmarks: [], brief: {}, briefVersion: 0, uploads: [],
      study: null, ready: false, startedAt: at } as never);
    if (!c.ok) throw new Error(c.message);
  };
  const filed = async () => {
    const l = await r.ports.store.list(CLIENT, "web-material");
    return l.ok ? l.records.map((x) => x.record) : [];
  };
  const upload = async (bytes: Uint8Array, ext = "png") => {
    const p = await r.ports.files.put(CLIENT, { purpose: "other", bytes,
      extension: ext });
    if (!p.ok) throw new Error(p.message);
    return p.ref;
  };
  return { r, call, said, filed, upload };
}

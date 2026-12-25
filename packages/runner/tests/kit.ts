import path from "node:path";
import { fileURLToPath } from "node:url";
import type { MarketingTask } from "@payroll/contract";
import {
  marketingOk, marketingRefuse, type MarketingClock,
  type MarketingToolHost,
} from "@payroll/marketing/marketing";
import "../../../tools/lib/gen-loop-open-testkit.mjs";
import { createRunner } from "../src";
import { serviceIds } from "../src/pack-scope";
import type {
  ModelSession, RunEvent, SessionEnd, SessionRequest,
} from "../src/types";

export const ROOT = path.resolve(path.dirname(fileURLToPath(
  import.meta.url)), "../../..");

export const TASK: MarketingTask = {
  id: "00000000-0000-4000-8000-0000000000f1", client: "demo-bakery",
  agent: "client-onboarding", artifact: "access-checklist", step: "start",
  todo: "Take the start step on access-checklist version 1.",
  builtFrom: [{ artifact: "client-brief", version: 1 }],
    period: "2026-12-01-31d",
  version: 1, state: "running", createdAt: "2026-12-06T09:00:00.000Z" };

export const END: SessionEnd = { reason: "finished", turns: 2,
  usage: { inputTokens: 10, outputTokens: 5, cachedTokens: 3 },
  costMicros: 1234 };

export const clock: MarketingClock = {
  now: async () => ({ ok: true, instant: "2026-12-06T09:00:00.000Z" }),
  localDate: async () => ({ ok: true, date: "2026-12-06" }) };

/** A host that records its calls and answers as told. */
export function fakeHost(answer?: (n: string) => unknown) {
  const calls: { name: string; input: unknown }[] = [];
  const host: MarketingToolHost = { call: async (name, input) => {
    calls.push({ name, input });
    const a = answer?.(name);
    return a === "refuse" ? marketingRefuse("refused", "not yours")
      : marketingOk({ output: a ?? { fine: true } }) as never;
  } };
  return { host, calls };
}

/** A "model" that does what `script` says with the request it gets. */
export function scripted(script: (r: SessionRequest) => Promise<
  Partial<SessionEnd> | void>): ModelSession & { seen: SessionRequest[] } {
  const seen: SessionRequest[] = [];
  return { seen, run: async (r) => {
    seen.push(r);
    const more = await script(r);
    return { ...END, ...more };
  } };
}

/** An all-in-one order: every service of org/services.json. */
export const ALL_SERVICES = serviceIds(ROOT);

export function make(session: ModelSession, limits = { maxTurns: 10,
  maxSeconds: 30, maxCostMicros: 5_000_000 },
services: readonly string[] = ALL_SERVICES,
extra: Partial<Parameters<typeof createRunner>[0]> = {}) {
  const events: RunEvent[] = [];
  let n = 0;
  const runner = createRunner({ root: ROOT, session, limits, clock, services,
    sink: { event: (e) => { events.push(e); } }, ...extra,
    ids: () => `00000000-0000-4000-8000-${(n += 1).toString(16)
      .padStart(12, "0")}` });
  return { runner, events };
}

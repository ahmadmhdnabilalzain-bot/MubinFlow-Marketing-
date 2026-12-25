// The council's seats (LEDGER 4ly, 4db, 4na, 4nb): every seat is
// Claude, on an agent that reads its packs: the creative director on
// Opus (the model of org/runtime.json), the strategist and the web
// developer (with the web) on Sonnet. The models differ, so the council
// keeps a second opinion. No cheap model sits;
// `marketingCheckCouncilSeats` refuses a list that has one. Every
// question and answer can be filed under `dir`.
import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import type { MarketingCouncilPhase } from "@payroll/contract";
import type { MarketingCouncilMember } from "@payroll/marketing/marketing";
import { marketingTestClock } from "@payroll/marketing/marketing";
import { marketingCheckCouncilSeats } from "./council-seats";
import { marketingClaudeCouncilMember } from "./council-member";
import { marketingMeteredSeat } from "./floor-seats";

/** `service`: the council's service (LEDGER 4tz); none by default: a
 * sitting with no service is refused at the door. */
export type MarketingCouncilSeatsConfig = { root: string; dir?: string;
  service?: string };

/** The creative director's model, as org/runtime.json gives it. */
function directorModel(root: string): string {
  const rt = JSON.parse(fs.readFileSync(path.join(root, "org",
    "runtime.json"), "utf8")) as { models: Record<string, string> };
  const m = rt.models["creative-director"];
  if (m === undefined) throw new Error("no creative-director model");
  return m;
}

/** Files each question and answer of a seat under `dir`. */
function filed(m: MarketingCouncilMember, dir: string | undefined):
  MarketingCouncilMember {
  if (dir === undefined) return m;
  const log = (v: unknown) => fs.appendFileSync(path.join(dir,
    "members.jsonl"), `${JSON.stringify(v)}\n`);
  return { id: m.id, vendor: m.vendor, model: m.model,
    ...(m.readsPacks === undefined ? {} : { readsPacks: m.readsPacks }),
    ...(m.worstAskUsd === undefined ? {}
      : { worstAskUsd: (p: MarketingCouncilPhase, n: number) =>
          m.worstAskUsd!(p, n) }),
    ...(m.renew === undefined ? {}
      : { renew: () => filed(m.renew!(), dir) }),
    async ask(a) {
      const t0 = Date.now();
      try {
        const r = await m.ask(a);
        log({ member: m.id, phase: a.phase, ms: Date.now() - t0,
          costUsd: r.costUsd, answer: r.text });
        return r;
      } catch (e) {
        log({ member: m.id, phase: a.phase, ms: Date.now() - t0,
          error: String(e) });
        throw e;
      }
    } };
}

/** The seat, every ask of it through the usage gateway. */
function metered(job: string, agent: string, m: MarketingCouncilMember,
  service: string | undefined): MarketingCouncilMember {
  return marketingMeteredSeat(m, { job, step: "council", role: agent,
    service,
    estimateUsd: 0.35, estimateOf: (a) => m.worstAskUsd?.(a.phase as never, 0)
      ?? 0.35 });
}

/** Builds one Claude seat of a job's council. */
function claudeSeat(job: string, c: MarketingCouncilSeatsConfig) {
  const dir = c.dir;
  if (dir !== undefined) {
    fs.mkdirSync(path.join(dir, "agent-events"), { recursive: true });
  }
  // every call of a seat, the refill rounds too, is metered (LEDGER 4la)
  // under the job, the step `council` and the seat's agent as its role
  return (id: string, agent: string, model = "claude-sonnet-5-6") =>
    metered(job, agent, marketingClaudeCouncilMember({
    id, agent: agent as never, model, root: c.root,
    client: "mubinflow-council", clock: marketingTestClock().port,
    ids: () => randomUUID(), maxTurns: 20, maxCostUsd: 0.35,
    maxSeconds: 150, perPhaseLimits: true,
    ...(c.service ? { service: c.service } : {}),
    ...(dir === undefined ? {} : { onEvent: (m, e) => fs.appendFileSync(
      path.join(dir, "agent-events", `${m}.jsonl`), `${JSON.stringify(
        e.kind === "start" ? { ...e, system: `[${e.system.length} chars: `
          + "the agent file]" } : e)}\n`) }) }),
    c.service);
}

/** The managing director's own seat: it rules where a seat of the
 * council and the chair cannot agree. */
export function marketingCouncilDirector(job: string,
  c: MarketingCouncilSeatsConfig): MarketingCouncilMember {
  const m = claudeSeat(job, c)("claude-managing-director",
    "managing-director");
  return filed(m, c.dir);
}

/** The three seats of a council for a job. Throws if one is cheap. */
export function marketingCouncilMembers(job: string,
  c: MarketingCouncilSeatsConfig): MarketingCouncilMember[] {
  const claude = claudeSeat(job, c);
  const seats = [
    claude("claude-opus-creative-director", "creative-director",
      directorModel(c.root)),
    claude("claude-sonnet", "marketing-strategist"),
    claude("claude-sonnet-web", "web-developer"),
  ];
  marketingCheckCouncilSeats(seats);
  return seats.map((m) => filed(m, c.dir));
}

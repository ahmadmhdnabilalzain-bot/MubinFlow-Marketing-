// The one gate in front of every paid call (LEDGER 4eb): no paid call
// unless the spec is complete and confirmed, every free check has
// passed and the route is the best one (4db). `admit` runs the checks
// and issues a ticket for one call; the adapters take a ticket with
// `consume` and a call without one is refused before any key is opened.
// A refusal names what is missing and costs nothing.
import {
  marketingShotMissing, marketingShotWords,
  type MarketingFirstShot, type ShotAnswer, type ShotSpec,
} from "@payroll/marketing/marketing";
import {
  briefGuard, clearanceGuard, clientWorkGuard, gateGuard, gateIsOpen,
  type ClearanceFile,
} from "./route-guard";
import { whyNotAllowed } from "./gen-models";
import { lockGate } from "./lock-gate";
import type { Registry } from "./lock-registry";
import type { ShotIn } from "./film-plan";
import { lintPrompt } from "./prompt-lint";
import { checkRules } from "./rules-check";
import type { RulesRequest } from "./rules-types";
import type { ProviderId } from "./types";

/** What the host supplies to the checks that need its records. */
export type FirstShotDeps = {
  /** The rules request of a spec, where the model has rule rows. */
  rules?: (s: ShotSpec) => RulesRequest | undefined;
  /** The registry and the shots a film uses, for the lock gate. */
  locks?: (client: string, s: ShotSpec) =>
  { registry: Registry; shots: ShotIn[] } | undefined;
  /** The best route for this kind (4db), as the route table holds it. */
  best?: (s: ShotSpec) => { provider: string; model: string } | undefined;
  /** Whether the client's brief asks for a 4K still in writing
   * (4dc). Films are never 4K (5ay). */
  written4k?: (client: string, s: ShotSpec) => boolean;
  /** The id of the client's brief this job is paid for (4bt). Unset,
   * or an empty answer: the job is refused. */
  brief?: (client: string, s: ShotSpec) => string | undefined;
  /** Whether the paid-generation gate is open (4fj). Unset: read from
   * `org/gate.json`, which is closed until the owner opens it. */
  gateOpen?: () => boolean;
  /** Which providers are cleared for client work (4cj). Unset: read
   * from `org/provider-clearance.json`. */
  clearance?: ClearanceFile;
};

/** What a paid adapter holds up to be let through. */
export type FirstShotUse = { provider: ProviderId; asset?: string };

/** The gate: the tool's side (`admit`) and the adapters' (`consume`). */
export interface FirstShotGate extends MarketingFirstShot {
  consume(client: string, use: FirstShotUse):
  { ok: true } | { ok: false; message: string };
  /** Tickets issued and not yet used. */
  open(): number;
}

const no = (missing: string[]): ShotAnswer => ({ ok: false, missing,
  message: marketingShotWords(missing) });

function freeChecks(client: string, s: ShotSpec, d: FirstShotDeps):
string[] {
  const out = marketingShotMissing(s);
  const open = (d.gateOpen ?? gateIsOpen)();
  for (const g of [gateGuard(open), clearanceGuard(s.provider, d.clearance),
    briefGuard(d.brief?.(client, s))]) {
    if (g && !g.ok) out.push(g.message);
  }
  const gen = s.kind === "picture" ? "picture"
    : s.kind.startsWith("film-") ? "video" : null;
  const off = gen ? whyNotAllowed(gen, s.model) : null;
  if (off) out.push(off);
  if (s.kind !== "voice") {
    for (const i of lintPrompt(s.prompt).refusals) {
      out.push(`a prompt without ${i.code}: ${i.message}`);
    }
  }
  const g = clientWorkGuard({ model: s.model, film: gen === "video",
    ...(s.size ? { size: s.size } : {}) },
  d.written4k?.(client, s) ?? false);
  if (g && !g.ok) out.push(g.message);
  const rq = d.rules?.(s);
  const v = rq ? checkRules(rq) : undefined;
  if (v && !v.ok) {
    for (const b of v.breaks) out.push(`rule ${b.rule}: ${b.said}`);
  }
  const l = d.locks?.(client, s);
  const lg = l ? lockGate(l.registry, l.shots) : undefined;
  if (lg && !lg.ok) out.push(lg.message);
  const best = d.best?.(s);
  if (best && (best.provider !== s.provider || best.model !== s.model)) {
    out.push(`the best route for a ${s.kind} is ${best.provider} `
      + `${best.model} (4db), not ${s.provider} ${s.model}`);
  }
  return out;
}

/** A gate with its own tickets; one per host. */
export function createFirstShot(d: FirstShotDeps = {}): FirstShotGate {
  const tickets = new Map<string, number>();
  const key = (c: string, a: string, p: string) => `${c}|${a}|${p}`;
  return {
    async admit(client, s) {
      const missing = freeChecks(client, s, d);
      if (missing.length > 0) return no(missing);
      const k = key(client, s.asset, s.provider);
      tickets.set(k, (tickets.get(k) ?? 0) + 1);
      return { ok: true, ticket: k };
    },
    consume(client, use) {
      const hit = [...tickets.keys()].find((k) => use.asset === undefined
        ? k.startsWith(`${client}|`) && k.endsWith(`|${use.provider}`)
        : k === key(client, use.asset, use.provider));
      if (!hit) return { ok: false, message: "first-shot: no confirmed "
        + `ticket for this ${use.provider} call; nothing was sent` };
      const n = tickets.get(hit)! - 1;
      if (n <= 0) tickets.delete(hit); else tickets.set(hit, n);
      return { ok: true };
    },
    open: () => [...tickets.values()].reduce((a, b) => a + b, 0),
  };
}


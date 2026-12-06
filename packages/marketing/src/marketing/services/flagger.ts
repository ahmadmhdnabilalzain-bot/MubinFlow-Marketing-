// The flagger: raises the never-automatic flags that an agent cannot
// be trusted to raise on itself. It holds no rule: facts are read from
// the Store and judged by the engine, words from outside are put to
// the classifier and judged by the engine, and a fact only the host
// layer knows is raised by name. A flag, once raised, is never removed
// or changed: no method here can.
import { z } from "zod";
import {
  Id, MarketingAction, MarketingAgentId, MarketingClientId,
  MarketingNeverId,
} from "@payroll/contract";
import {
  marketingFlagAudience, marketingFlagConsent, marketingFlagDestination,
  marketingFlagRegulatedAdvert, marketingFlagSettings, marketingFlagSpend,
  MARKETING_FLAG_ROUTES, MARKETING_FLAG_RULES, type MarketingRaise,
  type MarketingRaised,
} from "@payroll/engine/marketing";
import { marketingOk, marketingRefuse } from "../ports";
import { marketingActionRaises, marketingRaisesOf } from "./flagger-facts";
import {
  marketingRaiseAll, type MarketingFlaggerOptions,
  type MarketingFlaggerPorts,
} from "./flagger-raise";
import { marketingReadFlags, type MarketingStoredFlag } from "./flagger-store";
import { marketingFlagText, marketingTextMarked } from "./flagger-text";

export * from "./flagger-classifier";
export * from "./flagger-raise";
export type { MarketingStoredFlag } from "./flagger-store";
export type { MarketingTextOutcome } from "./flagger-text";

const Action = z.strictObject({ client: MarketingClientId, action: Id });
const Facts = z.strictObject({ client: MarketingClientId, subject: Id,
  agent: MarketingAgentId, rule: z.enum(MARKETING_FLAG_RULES),
  facts: z.unknown() });
const Host = z.strictObject({ client: MarketingClientId, subject: Id,
  agent: MarketingAgentId, flag: MarketingNeverId,
  evidence: z.string().regex(/^[a-z0-9][a-z0-9 .:=-]{0,119}$/) });

const RULES: Record<(typeof MARKETING_FLAG_RULES)[number],
  (f: unknown) => MarketingRaised> = {
  spend: marketingFlagSpend, "regulated-advert": marketingFlagRegulatedAdvert,
  audience: marketingFlagAudience, destination: marketingFlagDestination,
  setting: marketingFlagSettings, consent: marketingFlagConsent,
};

const bad = (m: string) => marketingRefuse("invalid-input" as const, m);

/** The first never item a rule guards: raised when the rule cannot
 * judge its facts. */
function guardOf(rule: string): MarketingNeverId {
  const hit = Object.entries(MARKETING_FLAG_ROUTES).find(([, r]) =>
    r.by === "rule" && r.rule === rule);
  return (hit?.[0] ?? "spend-above-a-limit") as MarketingNeverId;
}

/** Makes the flagger, over the ports it needs and nothing else. */
export function marketingFlagger(
  ports: MarketingFlaggerPorts, options: MarketingFlaggerOptions = {},
) {
  const subjects = (a: MarketingAction) => a.payload.type === "reply"
    ? [a.id, a.payload.ref] : [a.id];
  const load = async (client: string, id: string) => {
    const r = await ports.store.get(client, "action", id);
    return r.ok ? r.record : null;
  };
  const raise = async (client: string, subject: string, agent: string,
    raises: readonly MarketingRaise[]) => {
    const made = await marketingRaiseAll(ports, client, subject, raises,
      { kind: "agent", agent: agent as never }, "to-release");
    return made.ok ? marketingOk({ flags: made.flags
      .map(({ created, told, ...f }): MarketingStoredFlag => f) }) : made;
  };
  const flagsOf = async (input: unknown) => {
    const p = Action.safeParse(input);
    if (!p.success) return bad("client and action ids are needed");
    const a = await load(p.data.client, p.data.action);
    if (!a) return marketingRefuse("not-found", "no such action");
    const flags = await marketingReadFlags(ports.store, a.client,
      subjects(a));
    return flags ? marketingOk({ flags }) : marketingRefuse(
      "store-failed", "the flags cannot be read");
  };
  const unclassified = async (a: MarketingAction):
  Promise<MarketingRaise[]> => {
    if (a.payload.type !== "reply") return [];
    const was = await marketingTextMarked(ports, a.client, a.payload.ref);
    return was ? [] : [{ id: "reply-to-complaint-or-regulated-question",
      evidence: "text-not-classified" }];
  };
  return {
    /** Raises the flags a stored action's own facts call for, and says
     * every flag now standing against it (or its comment). */
    async flagAction(input: unknown) {
      const p = Action.safeParse(input);
      if (!p.success) return bad("client and action ids are needed");
      const a = await load(p.data.client, p.data.action);
      if (!a) return marketingRefuse("not-found", "no such action");
      const day = await ports.clock.localDate();
      if (!day.ok) return marketingRefuse("no-clock", "the clock is down");
      const raises = [...await marketingActionRaises(ports.store, a.client,
        a, day.date), ...await unclassified(a)];
      const made = await marketingRaiseAll(ports, a.client, a.id, raises,
        { kind: "agent", agent: a.agent }, "to-release");
      if (!made.ok) return made;
      return flagsOf({ client: a.client, action: a.id });
    },
    /** Every flag standing against a stored action. */
    flagsOf,
    /** Classifies a comment or message before any agent sees a task. */
    flagText: (input: unknown) => marketingFlagText(ports, options, input),
    /** Raises the flags of a rule on facts the host gathered. */
    async flagFacts(input: unknown) {
      const p = Facts.safeParse(input);
      if (!p.success) return bad("the rule, subject and agent are needed");
      const raises: MarketingRaise[] = marketingRaisesOf(
        RULES[p.data.rule](p.data.facts), guardOf(p.data.rule));
      return raise(p.data.client, p.data.subject, p.data.agent, raises);
    },
    /** Raises a flag whose fact only the host layer can know. */
    async flagFromHost(input: unknown) {
      const p = Host.safeParse(input);
      if (!p.success) return bad("the flag, subject and agent are needed");
      if (MARKETING_FLAG_ROUTES[p.data.flag].by !== "host") {
        return marketingRefuse("not-a-host-route",
          "this flag is raised by its own rule, not by the host");
      }
      return raise(p.data.client, p.data.subject, p.data.agent,
        [{ id: p.data.flag, evidence: p.data.evidence }]);
    },
  };
}

/** The flagger as made. */
export type MarketingFlagger = ReturnType<typeof marketingFlagger>;

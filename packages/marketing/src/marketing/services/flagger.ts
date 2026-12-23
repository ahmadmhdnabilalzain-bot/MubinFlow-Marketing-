// The flagger: raises the never-automatic flags that an agent cannot
// be trusted to raise on itself. It holds no rule: facts are read from
// the Store and judged by the engine, words from outside are put to
// the classifier and judged by the engine, and a fact only the host
// layer knows is raised by name. A flag, once raised, is never removed
// or changed: no method here can. Every answer rests on every flag
// standing, and a flag that cannot be read is a refusal.
import { z } from "zod";
import {
  MarketingAgentId, MarketingClientId, MarketingId, MarketingNeverId,
} from "@payroll/contract";
import {
  marketingFlagAction, marketingFlagAudience, marketingFlagConsent,
  marketingFlagDestination, marketingFlagRegulatedAdvert,
  marketingFlagSettings, marketingFlagSpend, MARKETING_FLAG_ROUTES,
  MARKETING_FLAG_RULES, type MarketingRaise, type MarketingRaised,
} from "@payroll/engine/marketing";
import { marketingOk, marketingRefuse } from "../ports";
import {
  marketingActionRaises, marketingGuardOf, marketingRaisesOf,
  marketingSendRaises,
} from "./flagger-facts";
import {
  marketingRaiseAll, marketingSettle,
  type MarketingFlaggerEnv, type MarketingFlaggerOptions,
  type MarketingFlaggerPorts,
} from "./flagger-raise";
import {
  marketingReadFlags, marketingReadMarker, type MarketingSubject,
} from "./flagger-store";
import { marketingFlagText } from "./flagger-text";

export * from "./flagger-classifier";
export * from "./flagger-raise";
export type { MarketingStoredFlag } from "./flagger-store";
export type { MarketingTextOutcome } from "./flagger-text";

const Action = z.strictObject({ client: MarketingClientId,
  action: MarketingId });
const Send = z.strictObject({ client: MarketingClientId,
  subject: MarketingId, agent: MarketingAgentId });
const Type = z.enum(["action", "incoming"]);
const Facts = z.strictObject({ client: MarketingClientId,
  subject: MarketingId,
  subjectType: Type, agent: MarketingAgentId,
  rule: z.enum(MARKETING_FLAG_RULES),
  facts: z.unknown() });
const Host = z.strictObject({ client: MarketingClientId,
  subject: MarketingId,
  subjectType: Type, agent: MarketingAgentId, flag: MarketingNeverId,
  ref: MarketingId.optional() });

const RULES: Record<(typeof MARKETING_FLAG_RULES)[number],
  (f: unknown) => MarketingRaised> = {
  spend: marketingFlagSpend, "regulated-advert": marketingFlagRegulatedAdvert,
  audience: marketingFlagAudience, destination: marketingFlagDestination,
  setting: marketingFlagSettings, consent: marketingFlagConsent,
  action: marketingFlagAction,
};

const bad = (m: string) => marketingRefuse("invalid-input" as const, m);

/** A copy of what a caller sent, or null when it cannot be copied (a
 * getter that throws, a proxy): nothing is read from the original. */
function copy(raw: unknown): { v: unknown } | null {
  try { return { v: structuredClone(raw) }; } catch { return null; }
}

/** Makes the flagger, over the ports it needs and nothing else. */
export function marketingFlagger(
  ports: MarketingFlaggerPorts, options: MarketingFlaggerOptions = {},
) {
  const env: MarketingFlaggerEnv = { ports, options };
  const door = <T>(method: (input: unknown) => Promise<T>) =>
    async (raw: unknown) => {
      const c = copy(raw);
      if (!c) return bad("the input cannot be read");
      try { return await method(c.v); } catch {
        return marketingRefuse("port-failed" as const,
          "a port failed while the flagger worked");
      }
    };
  const load = async (client: string, id: string) => {
    const r = await ports.store.get(client, "action", id);
    return r.ok ? r.record : null;
  };
  const raise = async (client: string, subject: MarketingSubject,
    agent: string, raises: readonly MarketingRaise[]) => {
    const made = await marketingRaiseAll(env, client, subject, raises,
      { kind: "agent", agent: agent as never }, "host");
    return made.ok ? marketingSettle(env, client, [subject], "to-release")
      : made;
  };
  const unclassified = async (a: { client: string; payload: {
    type: string; ref: string } }): Promise<MarketingRaise[]> => {
    if (a.payload.type !== "reply") return [];
    const m = await marketingReadMarker(ports.store, a.client,
      a.payload.ref);
    return m.kind === "ok" && m.status === "ok" ? []
      : [{ id: "reply-to-complaint-or-regulated-question",
        evidence: "text-not-classified" }];
  };
  const subjects = (a: { id: string; payload: { type: string;
    ref: string } }): MarketingSubject[] => a.payload.type === "reply"
    ? [{ type: "action", id: a.id }, { type: "incoming",
      id: a.payload.ref }] : [{ type: "action", id: a.id }];
  return {
    /** Raises the flags a stored action's own facts call for, and says
     * every flag now standing against it (or its comment). */
    flagAction: door(async (input) => {
      const p = Action.safeParse(input);
      if (!p.success) return bad("client and action ids are needed");
      const a = await load(p.data.client, p.data.action);
      if (!a) return marketingRefuse("not-found", "no such action");
      const raises = [...await marketingActionRaises(ports.store, a.client,
        a), ...await unclassified(a)];
      const made = await marketingRaiseAll(env, a.client,
        { type: "action", id: a.id }, raises, { kind: "agent",
          agent: a.agent }, "rule");
      return made.ok ? marketingSettle(env, a.client, subjects(a),
        "to-release") : made;
    }),
    /** Raises what a send to people calls for, under the send's own id,
     * and says every flag standing against it. */
    flagSend: door(async (input) => {
      const p = Send.safeParse(input);
      if (!p.success) return bad("client, send and agent are needed");
      return raise(p.data.client, { type: "action", id: p.data.subject },
        p.data.agent, await marketingSendRaises(ports.store,
          p.data.client));
    }),
    /** Every flag standing against a stored action. */
    flagsOf: door(async (input) => {
      const p = Action.safeParse(input);
      if (!p.success) return bad("client and action ids are needed");
      const a = await load(p.data.client, p.data.action);
      if (!a) return marketingRefuse("not-found", "no such action");
      const r = await marketingReadFlags(ports, a.client, subjects(a));
      return r.ok ? marketingOk({ flags: r.flags }) : marketingRefuse(
        "flags-unreadable" as const, "the flags cannot be read");
    }),
    /** Classifies a comment or message before any agent sees a task. */
    flagText: door((input) => marketingFlagText(env, input)),
    /** Raises the flags of a rule on facts the host gathered. */
    flagFacts: door(async (input) => {
      const p = Facts.safeParse(input);
      if (!p.success) return bad("the rule, subject and agent are needed");
      const raises = marketingRaisesOf(RULES[p.data.rule](p.data.facts),
        marketingGuardOf(p.data.rule));
      return raise(p.data.client, { type: p.data.subjectType,
        id: p.data.subject }, p.data.agent, raises);
    }),
    /** Raises a flag whose fact only the host layer can know. The
     * evidence is the item and, if given, one id: no free text. */
    flagFromHost: door(async (input) => {
      const p = Host.safeParse(input);
      if (!p.success) return bad("the flag, subject and agent are needed");
      if (MARKETING_FLAG_ROUTES[p.data.flag].by !== "host") {
        return marketingRefuse("not-a-host-route" as const,
          "this flag is raised by its own rule, not by the host");
      }
      const evidence = [p.data.flag, p.data.ref].filter(Boolean).join(" ");
      return raise(p.data.client, { type: p.data.subjectType,
        id: p.data.subject }, p.data.agent, [{ id: p.data.flag, evidence }]);
    }),
  };
}

/** The flagger as made. */
export type MarketingFlagger = ReturnType<typeof marketingFlagger>;

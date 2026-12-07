// Identity for tests: sessions are made by `test.signIn`, which
// refuses anything that is not a signer with a role. The port has
// `current` and `require` only.
import { randomBytes } from "node:crypto";
import { MarketingSigner } from "@payroll/contract";
import {
  marketingGuard, marketingOk, marketingRefuse, type MarketingAnswer,
  type MarketingIdentity, type MarketingIdentityCode,
  type MarketingSession,
} from "../ports";

/** How a test signs people in and out. */
export interface MarketingSignHands {
  /** Signs a person in; returns a session. An agent is refused. */
  signIn(who: unknown, client: string | null):
  MarketingAnswer<{ session: string }, MarketingIdentityCode>;
  /** Ends a session. */
  signOut(session: string): MarketingAnswer<object, MarketingIdentityCode>;
}

/** Twelve hours, unless the caller says otherwise. */
export const MARKETING_SESSION_SECONDS = 12 * 3600;

/** What a caller may choose: how long a session lasts, and the time
 * it is measured by (milliseconds; the machine's if unset). */
export type MarketingIdentityOptions = {
  ttlSeconds?: number; now?: () => number;
};

/** Makes an identity with no one signed in. A session id is 32 random
 * bytes; a session lapses after `ttlSeconds` and is then refused. */
export function marketingMemoryIdentity(
  _ids: () => string, options: MarketingIdentityOptions = {},
): { port: MarketingIdentity; test: MarketingSignHands } {
  const sessions = new Map<string, MarketingSession & { until: number }>();
  const ttl = (options.ttlSeconds ?? MARKETING_SESSION_SECONDS) * 1000;
  const nowMs = options.now ?? Date.now;
  const get = (s: unknown) => {
    const x = typeof s === "string" ? sessions.get(s) : undefined;
    if (!x) return undefined;
    if (x.until <= nowMs()) {
      sessions.delete(s as string);
      return undefined;
    }
    return x;
  };
  const test: MarketingSignHands = {
    signIn(who, client) {
      const p = MarketingSigner.safeParse(who);
      if (!p.success || (client !== null && typeof client !== "string")) {
        return marketingRefuse("agent-not-signer",
          "only a client owner, a client member or the operator signs in");
      }
      const session = randomBytes(32).toString("hex");
      sessions.set(session, { signer: p.data, client,
        until: nowMs() + ttl });
      return marketingOk({ session });
    },
    signOut(s) {
      return sessions.delete(s) ? marketingOk()
        : marketingRefuse("not-signed-in", "no such session");
    },
  };
  const port: MarketingIdentity = {
    current: async (s) => {
      const x = get(s);
      return x ? marketingOk(structuredClone(
        { signer: x.signer, client: x.client }))
        : marketingRefuse("not-signed-in", "no such session");
    },
    require: async (s, client, roles) => {
      const x = get(s);
      if (!x) return marketingRefuse("not-signed-in", "no such session");
      const operator = x.signer.role === "operator";
      if (!operator && x.client !== client) {
        return marketingRefuse("not-this-client", "not this client");
      }
      if (!Array.isArray(roles) || !roles.includes(x.signer.role)) {
        return marketingRefuse("wrong-role", "not a role asked for");
      }
      return marketingOk({ signer: structuredClone(x.signer) });
    },
  };
  return { port: marketingGuard(port, "not-signed-in"), test };
}

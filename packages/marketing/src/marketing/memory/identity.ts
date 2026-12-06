// Identity for tests: sessions are made by `signIn`, which refuses
// anything that is not a signer with a role.
import { MarketingSigner } from "@payroll/contract";
import {
  marketingOk, marketingRefuse, type MarketingAnswer,
  type MarketingIdentity, type MarketingIdentityCode,
  type MarketingSession,
} from "../ports";

/** Identity with a way to sign people in. */
export interface MarketingMemoryIdentity extends MarketingIdentity {
  /** Signs a person in; returns a session. An agent is refused. */
  signIn(who: unknown, client: string | null):
  MarketingAnswer<{ session: string }, MarketingIdentityCode>;
  /** Ends a session. */
  signOut(session: string): void;
}

/** Makes an identity with no one signed in. */
export function marketingMemoryIdentity(
  ids: () => string,
): MarketingMemoryIdentity {
  const sessions = new Map<string, MarketingSession>();
  const get = (s: string) => sessions.get(s);
  return {
    signIn(who, client) {
      const p = MarketingSigner.safeParse(who);
      if (!p.success) {
        return marketingRefuse("agent-not-signer",
          "only a client owner, a client member or the operator signs in");
      }
      const session = `session-${ids()}`;
      sessions.set(session, { signer: p.data, client });
      return marketingOk({ session });
    },
    signOut: (s) => { sessions.delete(s); },
    current: async (s) => {
      const x = get(s);
      return x ? marketingOk(structuredClone(x))
        : marketingRefuse("not-signed-in", "no such session");
    },
    require: async (s, client, roles) => {
      const x = get(s);
      if (!x) return marketingRefuse("not-signed-in", "no such session");
      const operator = x.signer.role === "operator";
      if (!operator && x.client !== client) {
        return marketingRefuse("not-this-client", "not this client");
      }
      if (!roles.includes(x.signer.role)) {
        return marketingRefuse("wrong-role", "not a role asked for");
      }
      return marketingOk({ signer: structuredClone(x.signer) });
    },
  };
}

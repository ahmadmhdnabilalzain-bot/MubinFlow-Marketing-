// Identity for tests: sessions are made by `test.signIn`, which
// refuses anything that is not a signer with a role. The port has
// `current` and `require` only.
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

/** Makes an identity with no one signed in. */
export function marketingMemoryIdentity(
  ids: () => string,
): { port: MarketingIdentity; test: MarketingSignHands } {
  const sessions = new Map<string, MarketingSession>();
  const get = (s: unknown) =>
    typeof s === "string" ? sessions.get(s) : undefined;
  const test: MarketingSignHands = {
    signIn(who, client) {
      const p = MarketingSigner.safeParse(who);
      if (!p.success || (client !== null && typeof client !== "string")) {
        return marketingRefuse("agent-not-signer",
          "only a client owner, a client member or the operator signs in");
      }
      const session = `session-${ids()}`;
      sessions.set(session, { signer: p.data, client });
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
      if (!Array.isArray(roles) || !roles.includes(x.signer.role)) {
        return marketingRefuse("wrong-role", "not a role asked for");
      }
      return marketingOk({ signer: structuredClone(x.signer) });
    },
  };
  return { port: marketingGuard(port, "not-signed-in"), test };
}

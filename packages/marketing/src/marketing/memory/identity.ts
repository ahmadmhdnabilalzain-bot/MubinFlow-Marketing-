// Identity for tests: sessions are made by `test.signIn`, which
// refuses anything that is not a signer with a role. The port has
// `current` and `require` only.
import { createHash, randomBytes } from "node:crypto";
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

/** Where sessions may be kept beyond this process (a database), by
 * the hash of the session id, so every process sees the same ones. */
export interface MarketingSessionStore {
  put(hash: string, rec: { signer: MarketingSigner;
    client: string | null; until: number }): Promise<void>;
  get(hash: string): Promise<{ signer: MarketingSigner;
    client: string | null; until: number } | undefined>;
  del(hash: string): Promise<void>;
}

/** What a caller may choose: how long a session lasts, and the time
 * it is measured by (milliseconds; the machine's if unset). With a
 * store, the store is the truth and the map is only a cache. */
export type MarketingIdentityOptions = {
  ttlSeconds?: number; now?: () => number;
  store?: MarketingSessionStore;
};

const hashOf = (s: string) => createHash("sha256").update(s)
  .digest("hex");

/** Makes an identity with no one signed in. A session id is 32 random
 * bytes; a session lapses after `ttlSeconds` and is then refused. */
export function marketingMemoryIdentity(
  _ids: () => string, options: MarketingIdentityOptions = {},
): { port: MarketingIdentity; test: MarketingSignHands } {
  const sessions = new Map<string, MarketingSession & { until: number }>();
  const ttl = (options.ttlSeconds ?? MARKETING_SESSION_SECONDS) * 1000;
  const nowMs = options.now ?? Date.now;
  const store = options.store;
  /** Writes in flight, so a read right after a sign-in sees it. */
  const pending = new Map<string, Promise<unknown>>();
  const track = (s: string, run: () => Promise<unknown>) => {
    const w: Promise<unknown> = Promise.resolve(pending.get(s))
      .then(run).catch(() => undefined).finally(() => {
        if (pending.get(s) === w) pending.delete(s);
      });
    pending.set(s, w);
  };
  const get = async (s: unknown) => {
    if (typeof s !== "string") return undefined;
    await pending.get(s);
    let x = sessions.get(s);
    if (store) {
      const r = await store.get(hashOf(s));
      x = r ? { ...r } : undefined;
      if (x) sessions.set(s, x); else sessions.delete(s);
    }
    if (!x) return undefined;
    if (x.until <= nowMs()) {
      sessions.delete(s);
      if (store) await store.del(hashOf(s));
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
      const rec = { signer: p.data, client, until: nowMs() + ttl };
      sessions.set(session, rec);
      if (store) {
        track(session, () => store.put(hashOf(session), rec));
      }
      return marketingOk({ session });
    },
    signOut(s) {
      const had = sessions.delete(s);
      if (store) {
        track(s, () => store.del(hashOf(s)));
        return marketingOk();
      }
      return had ? marketingOk()
        : marketingRefuse("not-signed-in", "no such session");
    },
  };
  const port: MarketingIdentity = {
    current: async (s) => {
      const x = await get(s);
      return x ? marketingOk(structuredClone(
        { signer: x.signer, client: x.client }))
        : marketingRefuse("not-signed-in", "no such session");
    },
    require: async (s, client, roles) => {
      const x = await get(s);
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
  // asked who is signed in, a store that fails says so: it never says
  // that the person is signed out
  const { current } = marketingGuard({ current: port.current },
    "unreadable");
  return { port: { ...marketingGuard(port, "not-signed-in"), current },
    test };
}

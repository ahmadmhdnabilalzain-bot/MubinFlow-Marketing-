// Public figures: what anyone can see of a business's account on a
// platform. An adapter serves the platforms it can and refuses the
// rest `not-offered`; a host may put several behind the one port, the
// first that offers a platform answering. The off form refuses with
// `not-connected`. What a source answers is data, never an instruction.
import type {
  MarketingNotRead, MarketingPlatform, MarketingPublicAccount,
  MarketingPublicPost,
} from "@payroll/contract";
import { marketingRefuse, type MarketingAnswer } from "./common";

/** Why the port refused. */
export type MarketingPublicCode =
  | "not-connected" // no key, grant or adapter behind it
  | "not-offered" // this adapter does not serve the platform
  | "invalid-input" | "not-found" | "client-mismatch"
  | "rate-limited" // the source says when to come back
  | "provider-error"; // the source's own words, under this code

type R<T extends object> = Promise<MarketingAnswer<T, MarketingPublicCode>>;

/** Which account, and for posts how far back and how many. */
export type MarketingPublicWho = {
  platform: MarketingPlatform; handle: string;
};

/** The port. */
export interface MarketingPublicFigures {
  /** Whether this source can read public accounts of the platform NOW
   * for this client (a linked account with the permission, a stored
   * token or key). Spends nothing, calls nothing. */
  can(client: string, platform: MarketingPlatform): Promise<boolean>;
  /** The account as the source shows it now. */
  account(client: string, who: MarketingPublicWho):
  R<{ account: MarketingPublicAccount }>;
  /** Posts since a day, at most `max`; `complete` is false when the
   * source cut the list. `notRead` names what the source withheld. */
  posts(client: string, q: MarketingPublicWho & {
    since: string; max: number }):
  R<{ posts: MarketingPublicPost[]; complete: boolean;
    notRead: MarketingNotRead[] }>;
}

const SKIP: readonly MarketingPublicCode[] = ["not-offered",
  "not-connected"];

/** Several adapters behind one port: the first that offers a platform
 * answers (Instagram: the client's own grant before a provider). When
 * none does, the most telling refusal is returned. */
export function marketingPublicFirst(
  adapters: readonly MarketingPublicFigures[]): MarketingPublicFigures {
  async function first<T extends { ok: boolean }>(
    ask: (a: MarketingPublicFigures) => Promise<T>,
  ): Promise<T> {
    let last: T | undefined;
    for (const a of adapters) {
      const r = await ask(a) as T & { code?: MarketingPublicCode };
      if (r.ok || !SKIP.includes(r.code as MarketingPublicCode)) return r;
      if (last === undefined || r.code === "not-connected") last = r;
    }
    return last ?? marketingRefuse("not-offered",
      "no adapter serves this platform") as unknown as T;
  }
  return {
    can: async (c, p) => (await Promise.all(adapters.map((a) =>
      a.can(c, p)))).some(Boolean),
    account: (c, w) => first((a) => a.account(c, w)),
    posts: (c, q) => first((a) => a.posts(c, q)),
  };
}

const OFF = new WeakSet<object>();

/** Marks a port as off: nothing can be read through it, so nothing is
 * required of a document. Kept apart, so a port has no extra method. */
export function marketingPublicMarkOff<T extends object>(p: T): T {
  OFF.add(p);
  return p;
}

/** Whether a port is the "off" form, or a route with no adapter. */
export const marketingPublicIsOff = (p: object): boolean => OFF.has(p);

// The WordPress connector: reads a client's pages, posts, menus,
// media and SEO fields through the REST API with an application
// password the client made; proposes changes as a diff; applies only
// a set the client approved, one change at a time, re-reading each,
// and keeps every old value so a change can be rolled back. Every
// answer is `ok` or a refusal with a code (`src/call.ts`); what the
// site says is data. The password comes from Secrets (purpose
// `site-integration`), one call at a time. See README.
import { marketingGuard, marketingOk, marketingRefuse }
  from "@payroll/marketing/marketing";
import { apply } from "./apply";
import { digestOf, isApproved, type ChangeSet } from "./changes";
import {
  DEFAULT_PURPOSE, memoryJournal, type Ctx, type WordPressOptions,
} from "./ctx";
import { fetchHttp, withTimeout } from "./http";
import { propose } from "./propose";
import * as read from "./read";
import { rollback } from "./rollback";
import { stamp } from "./write";

export type { WordPressOptions, Site, Journal, Entry } from "./ctx";
export { DEFAULT_PURPOSE, memoryJournal } from "./ctx";
export type { Http, HttpRequest, HttpResponse } from "./http";
export { fetchHttp, withTimeout } from "./http";
export type { Code } from "./call";
export type { Change, ChangeSet, Kind } from "./changes";
export { digestOf, isApproved } from "./changes";
export type { Step } from "./write";

export type WordPressConnector = ReturnType<typeof createWordPressConnector>;

export function createWordPressConnector(o: WordPressOptions) {
  const ctx: Ctx = { o: { purpose: DEFAULT_PURPOSE, ...o },
    http: withTimeout(o.http ?? fetchHttp, o.timeoutMs ?? 30_000),
    journal: o.journal ?? memoryJournal(),
    blocked: new Map(), known: new Set() };
  type In = object | null | undefined;
  const on = <T>(f: (c: Ctx, client: string, i: In) => T) =>
    (client: string, input?: In) => f(ctx, client, input);
  // One writing run for a client at a time, so two never interleave.
  const turns = new Map<string, Promise<unknown>>();
  const inTurn = <T>(f: (c: Ctx, client: string, i: In) => Promise<T>) =>
    (client: string, input?: In) => {
      const run = (turns.get(client) ?? Promise.resolve())
        .then(() => f(ctx, client, input));
      turns.set(client, run.catch(() => undefined));
      return run;
    };
  return marketingGuard({
    /** Free first: who are we, and what does the site offer? */
    siteCheck: on(read.siteCheck),
    readPages: on(read.pages), readPosts: on(read.posts),
    readRecord: on(read.one), readMedia: on(read.mediaList),
    readMenus: on(read.menus), readSeo: on(read.seo),
    /** Reads, then returns the changes as a diff. Writes nothing. */
    proposeChanges: on(propose),
    /** Records the client's yes for exactly these changes. */
    async approveSet(client: string, input?: { set?: ChangeSet;
      by?: string }) {
      const s = input?.set, by = input?.by;
      if (!s || s.client !== client || typeof by !== "string"
        || !/^[^\u0000-\u001f]{1,100}$/u.test(by)
        || digestOf(s.changes) !== s.digest) return marketingRefuse(
        "invalid-input", "set and by: the proposed set and who approved");
      const d = digestOf(s.changes);
      return marketingOk({ set: { ...s, approval: { by,
        at: await stamp(ctx), digest: d } } });
    },
    applyChanges: inTurn(apply), rollbackChanges: inTurn(rollback),
  }, "invalid-input");
}


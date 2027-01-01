// A row about consent closes by itself once a later reading has lifted
// what it was filed for.
import type { MarketingAlarm, MarketingConsent } from "@payroll/contract";
import { marketingAsksOf, marketingAskSubject } from "./consent-asks";
import { marketingPicturesHeld } from "./consent-order";
import { marketingConsentSettle } from "./consent-record";
import { marketingMessageKey, MARKETING_STANDING }
  from "./consent-state";
import { marketingNewestBack } from "./newest-back";
import { marketingPartBack } from "./sent-back-unmade";
import type { MarketingStore } from "../ports";

const WORDS = "consent words ";
const ASKS = "consent asks ";
const ORDER = "order pictures ";
const PIECE = "piece ";
const MARKS = "pictures ";
const BACK = "sent back ";

const FILES = "export ";
const UNSIGNED = "unsigned ";
const TWIN = "twin ";
const UNANSWERED = "unanswered ";
const MAKER = "maker ";
const UNMADE = "unmade ";
const CEILING = "ceiling ";

/** Something the client sent back still waits to be worked. */
async function waits(store: MarketingStore, client: string) {
  const docs = await store.list(client, "document");
  const posts = await store.list(client, "post",
    (p) => p.state === "changes-requested");
  return !docs.ok || !posts.ok
    || posts.records.length > 0
    || marketingNewestBack(docs.records.map((r) => r.record)).length > 0;
}

async function made(store: MarketingStore, client: string, id: string) {
  const post = await store.get(client, "post", id);
  return post.ok && post.record.state !== "changes-requested";
}

/** The post a person was told of has been made again. */
async function remade(store: MarketingStore, client: string,
  subject: string): Promise<boolean> {
  const change = await store.get(client, "client-change",
    subject.slice(BACK.length));
  if (!change.ok || change.record.about.type !== "piece") return false;
  return made(store, client, change.record.about.post);
}

/** What a maker was asked for is no longer sent back. */
async function handedIn(store: MarketingStore, client: string,
  subject: string): Promise<boolean> {
  const [, id, artifact] = subject.split(" ");
  const change = await store.get(client, "client-change", id!);
  if (!change.ok) return false;
  const about = change.record.about;
  const of = about.type === "document" ? about
    : about.returned?.find((r) => r.artifact === artifact);
  if (!of) return false;
  const docs = await store.list(client, "document", (d) =>
    d.envelope.artifact === of.artifact && d.key === of.key);
  if (!docs.ok) return false;
  return docs.records.length > 0 && !await marketingPartBack(store,
    change.record, { version: of.version,
      period: "period" in of ? of.period : undefined },
    docs.records.map((r) => r.record));
}

type Cause = (subject: string) => Promise<boolean>;

/** A message's row: it was read, and each picture it held has since had
 * its own yes. */
function wordsLifted(store: MarketingStore, client: string,
  all: readonly MarketingConsent[], none: boolean): Cause {
  return async (subject) => {
    const key = subject.slice(WORDS.length);
    const read = await store.get(client, "consent-read", key);
    const said = await store.list(client, "consent-said",
      (s) => marketingMessageKey(s.chat, s.at) === key
        && (s.says === "no" || s.says === "unclear"));
    if (!said.ok || (read.ok && !read.record.done)) return false;
    if (!read.ok && !said.records.length) return false;
    const yes = (since: string, subject?: string) => all.filter((q) =>
      (!subject || q.subject === subject) && q.askedAt > since)
      .at(-1)?.answer === "yes";
    // an early no: every picture there has had its own yes since
    return said.records.every(({ record: s }) =>
      s.subject === MARKETING_STANDING ? none && yes(s.at)
        : yes(s.at, s.subject));
  };
}

function asksLifted(all: readonly MarketingConsent[]): Cause {
  return async (subject) => all.some((q) => {
    const same = marketingAsksOf(all, q.kind, q.subject);
    const last = same.at(-1)!.answer;
    return marketingAskSubject(q) === subject
      && (last === "yes" || last === "no");
  });
}

/** The attempt the row is about no longer waits for its answer. */
async function answered(store: MarketingStore, client: string, id: string) {
  const got = await store.get(client, "media-attempt", id);
  return got.ok && got.record.state !== "pending";
}

export async function marketingConsentLift(store: MarketingStore,
  client: string, at: string): Promise<void> {
  const open = await store.list(client, "alarm", (a: MarketingAlarm) =>
    a.kind === "talk-held" && !a.closedAt
    && [WORDS, ASKS, ORDER, PIECE, MARKS, BACK, FILES, UNSIGNED, TWIN,
      UNANSWERED,
      MAKER, UNMADE, CEILING]
      .some((s) =>
      a.subject.startsWith(s)));
  if (!open.ok || !open.records.length) return;
  const all = await marketingConsentSettle(store, client);
  if (!all) return;
  const none = await marketingPicturesHeld(store, client) === 0;
  for (const { record, version } of open.records) {
    const s = record.subject;
    const lifted = s.startsWith(CEILING)
      ? !!record.answer && !await waits(store, client)
      : [ORDER, PIECE, MARKS].some((x) => s.startsWith(x))
      ? none : s.startsWith(BACK) ? await remade(store, client, s)
      : s.startsWith(MAKER) || s.startsWith(UNMADE)
        ? await handedIn(store, client, s)
      : [FILES, UNSIGNED, TWIN].some((x) => s.startsWith(x))
        ? await made(store, client, s.slice(s.indexOf(" ") + 1))
      : s.startsWith(UNANSWERED)
        ? await answered(store, client, s.slice(UNANSWERED.length))
      : s.startsWith(ASKS) ? await asksLifted(all)(s)
        : await wordsLifted(store, client, all, none)(s);
    if (lifted) {
      await store.replace(client, "alarm", { ...record, closedAt: at },
        version);
    }
  }
}

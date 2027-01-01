// Every kind of record, judged for a client's own words (LEDGER 5dp). A
// kind added to the store fails the test until it stands in one list.
// The one choice of what stands for an order: the host's rulings and the
// gate's read it.

type Rec = Record<string, unknown> & {
  turns?: { from: string; text: string; at: string }[];
  text?: { en?: string }; };
/** One thing said on an order; `service` where the record names one. */
export type MarketingSaid = { from: string; text: string; at: string;
  service?: string | undefined; order?: string | undefined;
  state?: MarketingSaidState | undefined };
/** Where a word stands, where its record says. */
export type MarketingSaidState = "open" | "done" | "refused";
/** What ties a record to an order, and what was said in it. */
export type MarketingKind = { order?: string | undefined;
  job?: string | undefined; said: MarketingSaid[];
  /** Said where the record names no order: by date and kind. */
  loose?: { at: string; text: string;
    state?: MarketingSaidState | undefined }[] | undefined };

/** The job a piece's action or a document belongs to. */
export type MarketingLinks = {
  changed: (r: Record<string, unknown>) => MarketingSaidState;
  action: (id: unknown) => string | undefined;
  document: (artifact: unknown, version: unknown) => string | undefined };

const s = (v: unknown) => typeof v === "string" ? v : undefined;
const one = (text: unknown, at: unknown): MarketingSaid[] => s(text)
  ? [{ from: "client", text: s(text)!, at: s(at) ?? "" }] : [];
// a rebought service keeps its chat: each mark ends an earlier order's
// turns. An earlier order with no id on file is nobody's to be shown.
const MARK = "[the client ordered this service again]";
/** The turns of the order a chat is on now: those after its last mark. */
export const marketingOwnTurns = <T extends { text: string }>(
  turns: readonly T[]): T[] =>
  turns.slice(turns.map((t) => t.text).lastIndexOf(MARK) + 1);
const chat = (r: Rec): MarketingKind => {
  const turns = r.turns ?? [];
  const marks = turns.filter((t) => t.text === MARK).length;
  const earlier = (r["earlier"] ?? []) as string[];
  let seen = 0;
  return { order: s(r["order"]), job: s(r["jobNumber"]),
    said: turns.map((t) => {
      if (t.text === MARK) seen += 1;
      const of = seen === marks ? s(r["order"])
        : earlier[earlier.length - marks + seen] ?? "";
      return { ...t, service: s(r["service"]),
        ...(marks ? { order: of } : {}) };
    }).filter((t) => t.text !== MARK) };
};
const onJob = (text: string, at = "at") => (r: Rec): MarketingKind => ({
  job: s(r["jobNumber"]), said: one(r[text], r[at]) });

const stated = (said: MarketingSaid[], state?: MarketingSaidState) =>
  state ? said.map((t) => ({ ...t, state })) : said;
const shut = (r: Rec): MarketingSaidState =>
  r["state"] === "closed" ? "done" : "open";

// words on an order, else words that name none
const tied = (r: Rec, job: string | undefined, text: unknown,
  at: unknown, state?: MarketingSaidState): MarketingKind => {
  const order = s(r["order"]);
  const said = stated(one(text, at), state);
  return order || job ? { order, job, said } : { said: [], loose: said };
};
/** What a change hangs on. */
export type MarketingChangeAbout = { type?: unknown; action?: unknown;
  artifact?: unknown; version?: unknown };

/** The job of what a change hangs on, where it can still be found. */
export const marketingChangeJob = (about: MarketingChangeAbout,
  links: MarketingLinks): string | undefined => about.type === "piece"
  ? links.action(about.action)
  : links.document(about.artifact, about.version);

const change = (r: Rec, links: MarketingLinks): MarketingKind =>
  tied(r, marketingChangeJob((r["about"] ?? {}) as MarketingChangeAbout,
    links), r["wordsData"], r["at"], links.changed(r));

/** Kinds that keep a client's words, and how to read them. */
export const MARKETING_WORD_KINDS: Record<string,
  (r: Rec, links: MarketingLinks) => MarketingKind> = {
  "intake-chat": chat, "adjust-chat": chat, "concept-chat": chat,
  "scene-chat": chat,
  "concept-pick": onJob("comments"),
  "concept-adjustment": onJob("said"),
  "job-adjustment": (r) => ({ job: s(r["jobNumber"]),
    said: one(r["said"] ?? r["request"], r["askedAt"]) }),
  "help-ticket": (r) => ({ job: s(r["jobNumber"]),
    said: stated(one(r["words"], r["at"]), shut(r)) }),
  "support-entry": (r) => ({ order: s(r["order"]),
    said: stated(one(r["message"], r["at"]), shut(r)) }),
  "client-message": (r) => ({ job: s(r["jobNumber"]), said:
    r["direction"] === "in" ? one(r.text?.en, r["at"]) : [] }),
  "service-order": (r) => ({ order: s(r["id"]),
    said: one(r["inquiry"], r["paidAt"]) }),
  "client-change": change,
  "client-request": (r) => tied(r, undefined, r["wordsData"], r["at"]),
  "revision-order": (r) => tied(r, undefined, r["wordsData"], r["at"],
    r["state"] === "declined" ? "refused" : "open"),
  intake: (r) => tied(r, undefined, r["notesData"], ""),
  "customer-material": (r) => r["givenBy"] === "client"
    ? tied(r, undefined, r["textData"], r["receivedOn"]) : { said: [] },
};

/** Kinds that keep no words of the client, or only a copy of words read
 * above (paid-request, owner-decision). */
export const MARKETING_NO_WORD_KINDS = `profile brand-sheet settings terms
content-choice scope switch period-budget cost-table default-mix
expectation top-up charge held-payment processed-event provider-funding
piece piece-reservation piece-settlement attempt-decision task agent-run
queue-item flag classification post-answer release gate-result batch
standing-release standing-usage action post connection capability
account-state campaign-spec platform-campaign audience-spec media-job
media-asset cost-entry spend-entry analysis arabic-check arabic-review
piece-texts arabic-confirmation arabic-lettering operator-settings
regulated-sectors inbox customer customer-consent provider-charge
callback-event payload conversation site-look web-use web-material
client-consent consent-said consent-read consent-answer picture-look
picture-marks web-walk-step site-check-use site-page site-reading
site-survey linked-account profile-reading document expert-choice
expert-use connector-ledger media-attempt first-shot finishing-act
paid-request public-account public-post public-use targets
published-figures signup-account signup-order signup-payment
signup-invoice daily-reading post-reading post-judgement learning-note
alarm read-fault run-start consult standing effort meeting client-number
client-file job job-history step-record concept-more arabic-ask
concept-turn job-review order-file job-test job-hosting job-approval
job-live-check job-site-bar shop-order site-booking booking-holds
stock-ledger job-host-access host-backup job-launch-domain job-floor
job-visual-floor job-request-routing guide-task provider-guide
support-reply owner-decision owner-answer job-delivery asset-record
client-followup shown-options film-watch`.split(/\s+/);

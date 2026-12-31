// Every kind of record, judged for a client's own words (LEDGER 5dp). A
// kind added to the store fails the test until it stands in one list.
// The one choice of what stands for an order: the host's rulings and the
// gate's read it.

type Rec = Record<string, unknown> & {
  turns?: { from: string; text: string; at: string }[];
  text?: { en?: string }; };
/** One thing said on an order; `service` where the record names one. */
export type MarketingSaid = { from: string; text: string; at: string;
  service?: string | undefined; order?: string | undefined };
/** What ties a record to an order, and what was said in it. */
export type MarketingKind = { order?: string | undefined;
  job?: string | undefined; said: MarketingSaid[] };

const s = (v: unknown) => typeof v === "string" ? v : undefined;
const one = (text: unknown, at: unknown): MarketingSaid[] => s(text)
  ? [{ from: "client", text: s(text)!, at: s(at) ?? "" }] : [];
// a rebought service keeps its chat: each mark ends an earlier order's
// turns. An earlier order with no id on file is nobody's to be shown.
const MARK = "[the client ordered this service again]";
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
    }) };
};
const onJob = (text: string, at = "at") => (r: Rec): MarketingKind => ({
  job: s(r["jobNumber"]), said: one(r[text], r[at]) });

/** Kinds that keep a client's words on an order, and how to read them. */
export const MARKETING_WORD_KINDS: Record<string, (r: Rec) => MarketingKind> = {
  "intake-chat": chat, "adjust-chat": chat, "concept-chat": chat,
  "scene-chat": chat,
  "concept-pick": onJob("comments"),
  "concept-adjustment": onJob("said"),
  "job-adjustment": (r) => ({ job: s(r["jobNumber"]),
    said: one(r["said"] ?? r["request"], r["askedAt"]) }),
  "help-ticket": onJob("words"),
  "support-entry": (r) => ({ order: s(r["order"]),
    said: one(r["message"], r["at"]) }),
  "client-message": (r) => ({ job: s(r["jobNumber"]), said:
    r["direction"] === "in" ? one(r.text?.en, r["at"]) : [] }),
  "service-order": (r) => ({ order: s(r["id"]),
    said: one(r["inquiry"], r["paidAt"]) }),
};

/** Kinds with a client's words that name no order: never shown, since
 * they cannot be told apart between two orders. */
export const MARKETING_NO_ORDER_KINDS: Record<string, string> = {
  "client-request": "a request of the client, tied to no order",
  "client-change": "names a monthly piece or document, not an order",
  "revision-order": "names a monthly piece, not an order",
  intake: "notes on the client as a whole",
  "customer-material": "a file of the client as a whole",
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

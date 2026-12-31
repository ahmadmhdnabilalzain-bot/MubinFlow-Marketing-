// Every kind of record, judged for a client's own words (LEDGER 5dp). A
// kind added to the store fails the test until it stands in one list.

type Rec = Record<string, unknown> & {
  turns?: { from: string; text: string; at: string }[];
  text?: { en?: string }; };
/** One thing said on an order; `service` where the record names one. */
export type Said = { from: string; text: string; at: string;
  service?: string | undefined };
/** What ties a record to an order, and what was said in it. */
export type Kind = { order?: string | undefined;
  job?: string | undefined; said: Said[] };

const s = (v: unknown) => typeof v === "string" ? v : undefined;
const one = (text: unknown, at: unknown): Said[] => s(text)
  ? [{ from: "client", text: s(text)!, at: s(at) ?? "" }] : [];
const chat = (r: Rec): Kind => ({ order: s(r["order"]),
  job: s(r["jobNumber"]), said: (r.turns ?? []).map((t) => ({ ...t,
    service: s(r["service"]) })) });
const onJob = (text: string, at = "at") => (r: Rec): Kind => ({
  job: s(r["jobNumber"]), said: one(r[text], r[at]) });

/** Kinds that keep a client's words on an order, and how to read them. */
export const WORDS: Record<string, (r: Rec) => Kind> = {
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
export const NO_ORDER: Record<string, string> = {
  "client-request": "a request of the client, tied to no order",
  "client-change": "names a monthly piece or document, not an order",
  "revision-order": "names a monthly piece, not an order",
  intake: "notes on the client as a whole",
  "customer-material": "a file of the client as a whole",
};

/** Kinds that keep no words of the client, or only a copy of words read
 * above (paid-request, owner-decision). */
export const NO_WORDS = `profile brand-sheet settings terms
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

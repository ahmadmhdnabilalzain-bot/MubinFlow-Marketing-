// What the client app tells the client, in English and Arabic
// (LEDGER 4qu). Plain words about the client's own work: no
// technology words, never "AI". Read by the server (to build a push)
// and by the bell and the opt-in (to say the same things on screen).
// the narrow path: this file is bundled for the browser, and the
// package's barrel pulls server-only code in with it
import { marketingOwnerTermProblem } from "@payroll/marketing/owner-terms";
import { clientLine } from "../../../org/client-arabic/lines";

export type NotifyLang = "en" | "ar";

export const KINDS = ["concepts-ready", "question-waiting",
  "brief-to-approve", "round-done", "site-delivered", "site-live",
  "reminder", "issue-asked", "new-message"] as const;
export type NotifyKind = (typeof KINDS)[number];

/** Held in the quiet hours unless urgent. Only a site going public
 * is worth waking someone for; everything else waits for morning. */
export const URGENT: ReadonlySet<NotifyKind> = new Set(["site-live"]);

type Words = { title: string; body: string; path: string;
  /** Where it goes when it names a job: the job's own page. */
  job?: (j: string) => string };
type Table = Record<NotifyKind, Words>;

// The words of the `notices` group of the client Arabic store
// (org/client-arabic/): the Arabic is shown once the group has its gate
// record (4me); until then the client reads the English.
const LINE: Record<NotifyKind, string> = {
  "concepts-ready": "conceptsReady", "question-waiting": "questionWaiting",
  "brief-to-approve": "briefToApprove", "round-done": "roundDone",
  "site-delivered": "siteDelivered", "site-live": "siteLive",
  "reminder": "reminder", "issue-asked": "issueAsked",
  "new-message": "newMessage" };
const PLACE: Record<NotifyKind, Pick<Words, "path" | "job">> = {
  "concepts-ready": { path: "/client/waiting",
    job: (j) => `/client/job/${j}/concepts` },
  "question-waiting": { path: "/client/questions" },
  "brief-to-approve": { path: "/client/brief" },
  "round-done": { path: "/client/orders" },
  "site-delivered": { path: "/client/orders" },
  "site-live": { path: "/client/orders" },
  "reminder": { path: "/client" },
  "issue-asked": { path: "/client/chat" },
  "new-message": { path: "/client/chat" } };

const table = (lang: NotifyLang): Table => Object.fromEntries(KINDS.map(
  (k) => [k, { title: clientLine(`notices.${LINE[k]}Title`)[lang],
    body: clientLine(`notices.${LINE[k]}Body`)[lang], ...PLACE[k] }])) as
  Table;

const TABLES: Record<NotifyLang, Table> = { en: table("en"),
  ar: table("ar") };

export type Notification = { kind: NotifyKind; title: string;
  body: string; url: string; urgent: boolean; tag: string };

// Every notification keeps the owner terms (the gate, one place for
// order mail and briefs too); a text that does not is never built.
const CHECKED = new Set<string>();
function keepsTerms(kind: NotifyKind, lang: NotifyLang,
  w: { title: string; body: string }): void {
  const id = `${kind}:${lang}`;
  if (CHECKED.has(id)) return;
  const why = marketingOwnerTermProblem(`${w.title}\n${w.body}`, "mail");
  if (why !== null) throw new Error(`notification ${id}: ${why}`);
  CHECKED.add(id);
}

/** The words of one notification. `base` is the app's base path;
 * `ref` (an order or job number) keeps two of a kind apart. */
export function notificationFor(kind: NotifyKind, lang: NotifyLang,
  o: { base?: string; ref?: string } = {}): Notification {
  const w = TABLES[lang][kind];
  keepsTerms(kind, lang, w);
  return { kind, title: w.title, body: w.body,
    url: `${o.base ?? ""}${o.ref && w.job ? w.job(o.ref) : w.path}`,
    urgent: URGENT.has(kind),
    tag: o.ref ? `${kind}:${o.ref}` : kind };
}

/** Which notification a queued client message means, from the
 * reason it was queued with (`delivery`, `reminder-30`, `ask-issue`,
 * `client-reminder`, `site-live`, ...). Any other message a person
 * on the team wrote is a new message. */
export function kindOfReason(reason: string): NotifyKind {
  if (reason === "delivery") return "site-delivered";
  if (reason === "site-live") return "site-live";
  if (reason === "ask-issue") return "issue-asked";
  if (reason === "client-reminder" || reason === "site-waiting"
    || /^reminder-\d+$/.test(reason)) return "reminder";
  return "new-message";
}

const UI_KEYS = ["ask", "on", "off", "wait", "denied", "unsupported",
  "bell", "none", "read"] as const;
const ui = (lang: NotifyLang) => ({
  ...Object.fromEntries(UI_KEYS.map((k) => [k, clientLine(
    `notices.ui${k[0]!.toUpperCase()}${k.slice(1)}`)[lang]])) as
    Record<(typeof UI_KEYS)[number], string>,
  unread: (n: number) => clientLine("notices.uiUnread", { n })[lang] });
const UI = { en: ui("en"), ar: ui("ar") } as const;

export const uiWords = (lang: NotifyLang) => UI[lang];

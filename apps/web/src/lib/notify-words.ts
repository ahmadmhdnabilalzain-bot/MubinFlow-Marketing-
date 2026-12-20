// What the client app tells the client, in English and Arabic
// (LEDGER 4qu). Plain words about the client's own work: no
// technology words, never "AI". Read by the server (to build a push)
// and by the bell and the opt-in (to say the same things on screen).
import { marketingArabicOr } from "@payroll/contract";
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

const EN: Table = {
  "concepts-ready": { title: "Your concepts are ready",
    body: "Have a look and pick the one you like.",
    path: "/client/waiting",
    job: (j) => `/client/job/${j}/concepts` },
  "question-waiting": { title: "We need one answer from you",
    body: "A question is waiting so your work can go on.",
    path: "/client/questions" },
  "brief-to-approve": { title: "Your brief is ready to approve",
    body: "Read it and confirm, and we will begin.",
    path: "/client/brief" },
  "round-done": { title: "Your round of changes is done",
    body: "See what changed and tell us if it is right.",
    path: "/client/orders" },
  "site-delivered": { title: "Your website is ready to download",
    body: "It comes as a zip with simple steps to put it online.",
    path: "/client/orders" },
  "site-live": { title: "Your website is live",
    body: "It is now public. Take a look.", path: "/client/orders" },
  "reminder": { title: "A small reminder",
    body: "Something is still waiting for you.", path: "/client" },
  "issue-asked": { title: "Tell us what is not right",
    body: "We would like to hear exactly what the issue is.",
    path: "/client/chat" },
  "new-message": { title: "You have a new message",
    body: "Your team has written to you.", path: "/client/chat" },
};

const AR: Table = {
  "concepts-ready": { title:
    marketingArabicOr("lib-notify-words.k001", "Your concepts are ready"),
    body:
      marketingArabicOr("lib-notify-words.k002",
        "Have a look and pick the one you like."),
      path: "/client/waiting",
    job: (j) => `/client/job/${j}/concepts` },
  "question-waiting": { title:
    marketingArabicOr("lib-notify-words.k003", "We need one answer from you"),
    body:
      marketingArabicOr("lib-notify-words.k004",
        "A question is waiting so your work can go on."),
      path: "/client/questions" },
  "brief-to-approve": { title:
    marketingArabicOr("lib-notify-words.k005",
      "Your brief is ready to approve"),
    body:
      marketingArabicOr("lib-notify-words.k006",
        "Read it and confirm, and we will begin."),
      path: "/client/brief" },
  "round-done": { title:
    marketingArabicOr("lib-notify-words.k007", "Your round of changes is done"),
    body:
      marketingArabicOr("lib-notify-words.k008",
        "See what changed and tell us if it is right."),
    path: "/client/orders" },
  "site-delivered": { title:
    marketingArabicOr("lib-notify-words.k009",
      "Your website is ready to download"),
    body:
      marketingArabicOr("lib-notify-words.k010",
        "It comes as a zip with simple steps to put it online."),
    path: "/client/orders" },
  "site-live": { title:
    marketingArabicOr("lib-notify-words.k011", "Your website is live"),
    body:
      marketingArabicOr("lib-notify-words.k012",
        "It is now public. Take a look."),
    path: "/client/orders" },
  "reminder": { title:
    marketingArabicOr("lib-notify-words.k013", "A small reminder"),
    body:
      marketingArabicOr("lib-notify-words.k014",
        "Something is still waiting for you."),
      path: "/client" },
  "issue-asked": { title:
    marketingArabicOr("lib-notify-words.k015", "Tell us what is not right"),
    body:
      marketingArabicOr("lib-notify-words.k016",
        "We would like to hear exactly what the issue is."),
      path: "/client/chat" },
  "new-message": { title:
    marketingArabicOr("lib-notify-words.k017", "You have a new message"),
    body:
      marketingArabicOr("lib-notify-words.k018",
        "Your team has written to you."),
      path: "/client/chat" },
};

const TABLES: Record<NotifyLang, Table> = { en: EN, ar: AR };

export type Notification = { kind: NotifyKind; title: string;
  body: string; url: string; urgent: boolean; tag: string };

/** The words of one notification. `base` is the app's base path;
 * `ref` (an order or job number) keeps two of a kind apart. */
export function notificationFor(kind: NotifyKind, lang: NotifyLang,
  o: { base?: string; ref?: string } = {}): Notification {
  const w = TABLES[lang][kind];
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

const UI = {
  en: { ask: "Tell me when something needs me",
    on: "Notifications are on", off: "Turn on notifications",
    wait: "Turning on...", denied: "Notifications are blocked in this "
      + "browser. Allow them in the site settings.",
    unsupported: "This browser cannot show notifications.",
    bell: "Notifications", none: "Nothing new.", read: "Mark all read",
    unread: (n: number) => `${n} unread` },
  ar: { ask:
    marketingArabicOr("lib-notify-words.k019",
      "Tell me when something needs me"),
    on: marketingArabicOr("lib-notify-words.k020", "Notifications are on"), off:
      marketingArabicOr("lib-notify-words.k021", "Turn on notifications"),
    wait: marketingArabicOr("lib-notify-words.k022", "Turning on..."), denied:
      marketingArabicOr("lib-notify-words.k023",
        "Notifications are blocked in this browser. Allow them in the "
        + "site settings."),
    unsupported:
      marketingArabicOr("lib-notify-words.k024",
        "This browser cannot show notifications."),
    bell: marketingArabicOr("lib-notify-words.k025", "Notifications"), none:
      marketingArabicOr("lib-notify-words.k026", "Nothing new."),
      read:
      marketingArabicOr("lib-notify-words.k027", "Mark all read"),
    unread: (n: number) => `${n} غير مقروء` },
} as const;

export const uiWords = (lang: NotifyLang) => UI[lang];

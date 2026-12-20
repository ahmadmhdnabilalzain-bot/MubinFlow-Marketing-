// What the client app tells the client, in English and Arabic
// (LEDGER 4qu). Plain words about the client's own work: no
// technology words, never "AI". Read by the server (to build a push)
// and by the bell and the opt-in (to say the same things on screen).
export type NotifyLang = "en" | "ar";

export const KINDS = ["concepts-ready", "question-waiting",
  "brief-to-approve", "round-done", "site-delivered", "site-live",
  "reminder"] as const;
export type NotifyKind = (typeof KINDS)[number];

/** Held in the quiet hours unless urgent. Only a site going public
 * is worth waking someone for; everything else waits for morning. */
export const URGENT: ReadonlySet<NotifyKind> = new Set(["site-live"]);

type Words = { title: string; body: string; path: string };
type Table = Record<NotifyKind, Words>;

const EN: Table = {
  "concepts-ready": { title: "Your concepts are ready",
    body: "Have a look and pick the one you like.",
    path: "/client/waiting" },
  "question-waiting": { title: "We need one answer from you",
    body: "A question is waiting so your work can go on.",
    path: "/client/questions" },
  "brief-to-approve": { title: "Your brief is ready to approve",
    body: "Read it and confirm, and we will begin.",
    path: "/client/chat" },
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
};

const AR: Table = {
  "concepts-ready": { title: "تصاميمك جاهزة",
    body: "ألقِ نظرة واختر التصميم الذي يعجبك.", path: "/client/waiting" },
  "question-waiting": { title: "نحتاج إجابة واحدة منك",
    body: "هناك سؤال ينتظرك حتى يستمر العمل.", path: "/client/questions" },
  "brief-to-approve": { title: "ملخص مشروعك جاهز للاعتماد",
    body: "اقرأه وأكّد، ثم نبدأ العمل.", path: "/client/chat" },
  "round-done": { title: "اكتملت جولة التعديلات",
    body: "اطّلع على ما تغيّر وأخبرنا إن كان مناسباً.",
    path: "/client/orders" },
  "site-delivered": { title: "موقعك جاهز للتحميل",
    body: "يصلك ملفاً مضغوطاً مع خطوات بسيطة لنشره.",
    path: "/client/orders" },
  "site-live": { title: "موقعك أصبح مباشراً",
    body: "الموقع متاح الآن للجميع. تفضّل بزيارته.",
    path: "/client/orders" },
  "reminder": { title: "تذكير بسيط",
    body: "ما زال هناك أمر ينتظرك.", path: "/client" },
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
    url: `${o.base ?? ""}${w.path}`, urgent: URGENT.has(kind),
    tag: o.ref ? `${kind}:${o.ref}` : kind };
}

/** The flow's own event names, as they are written in a job's
 * history, and the notification each one means. */
const FLOW: Record<string, NotifyKind> = {
  "concepts-offered": "concepts-ready",
  "question-raised": "question-waiting",
  "brief-drafted": "brief-to-approve",
  "round-closed": "round-done",
  "delivered": "site-delivered",
  "live-check": "site-live",
  "follow-up-due": "reminder",
};

/** Which notification a flow event means; null for the many events
 * the client has no need to hear about. */
export function kindOfFlowEvent(event: string): NotifyKind | null {
  return FLOW[event] ?? null;
}

const UI = {
  en: { ask: "Tell me when something needs me",
    on: "Notifications are on", off: "Turn on notifications",
    wait: "Turning on...", denied: "Notifications are blocked in this "
      + "browser. Allow them in the site settings.",
    unsupported: "This browser cannot show notifications.",
    bell: "Notifications", none: "Nothing new.", read: "Mark all read",
    unread: (n: number) => `${n} unread` },
  ar: { ask: "أخبرني عندما يحتاج أمر إلى انتباهي",
    on: "الإشعارات مفعّلة", off: "تفعيل الإشعارات",
    wait: "جارٍ التفعيل...", denied: "الإشعارات محظورة في هذا المتصفح. "
      + "اسمح بها من إعدادات الموقع.",
    unsupported: "هذا المتصفح لا يعرض الإشعارات.",
    bell: "الإشعارات", none: "لا جديد.", read: "تعليم الكل كمقروء",
    unread: (n: number) => `${n} غير مقروء` },
} as const;

export const uiWords = (lang: NotifyLang) => UI[lang];

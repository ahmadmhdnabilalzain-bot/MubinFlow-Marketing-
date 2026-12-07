// The words of the health pages, in both languages. They live apart
// from the message files so that the pages are added without a change
// to files other work edits. A reader's language decides; a missing
// Arabic word falls back to English.
import type { Locale } from "../i18n/config";

const en = {
  title: "Health", lead: "What runs, waits, fails and costs, now.",
  back: "Health", clients: "Clients", asOf: "As of",
  notJoined: "Health is not joined to the queue yet.",
  alerts: "Alerts", alertsNone: "No alert has been raised.",
  alertsHint: "One alert for each cause; sent through the notifier.",
  sent: "sent", failed: "not delivered", refused: "not connected",
  queue: "Queue", queueHint: "Depth and the oldest unit, by kind.",
  kind: "Kind", depth: "Waiting", oldest: "Oldest waits",
  bound: "Bound", late: "Past its bound", person: "A person waits",
  background: "Background", none: "None", min: "min",
  runs: "Runs by state", waiting: "Waiting", running: "Running",
  done: "Done", failedState: "Failed", held: "Held",
  failures: "Failures by cause", cause: "Cause", hour: "Last hour",
  day: "Last day", noFailures: "No failures in the last day.",
  rate: "Of {n} runs finished in the last hour, {f} failed.",
  vendors: "Vendors against their limits",
  vendorsHint: "Use of each key in the minute and in the day.",
  perMinute: "a minute", perDay: "a day", ok: "Within limits",
  near: "Near the limit", full: "At the limit",
  refusing: "Refusing until {t}", lowered: "Rate lowered to {n}",
  readFrom: "Limits read {d}",
  cost: "Cost today", costHint: "In AED, against each budget.",
  byClient: "By client", byVendor: "By vendor", budget: "budget",
  over: "Past the budget", at80: "Over 80 percent",
  grants: "Grants about to lapse", grantsNone: "No grant lapses soon.",
  days: "{n} days left", lapsed: "lapses within a day",
  reads: "Daily read", readsHint: "Each client's figures for today.",
  rdone: "Read", rpending: "Waiting", rfailed: "Failed",
  "rnot-connected": "Not connected", unknown: "Not known",
  openClient: "Open", spend: "Spend today", noSpend: "No spend yet.",
  clientLead: "One client's failures, spend, grants and daily read.",
  failuresOf: "Failures of this client",
} as const;

export type HealthText = Record<keyof typeof en, string>;

const ar: Partial<HealthText> = {
  title: "الحالة", lead: "ما يعمل وما ينتظر وما يفشل وما يكلّف الآن.",
  back: "الحالة", clients: "العملاء", asOf: "حتى",
  alerts: "التنبيهات", alertsNone: "لم يُرفع أي تنبيه.",
  queue: "الطابور", kind: "النوع", depth: "المنتظر",
  oldest: "أقدم انتظار", bound: "الحد", late: "تجاوز حدّه",
  person: "شخص ينتظر", background: "في الخلفية", none: "لا شيء",
  min: "دقيقة", runs: "التشغيلات حسب الحالة", waiting: "ينتظر",
  running: "يعمل", done: "تم", failedState: "فشل", held: "موقوف",
  failures: "الإخفاقات حسب السبب", cause: "السبب",
  hour: "آخر ساعة", day: "آخر يوم",
  noFailures: "لا إخفاقات في آخر يوم.",
  vendors: "الموردون مقابل حدودهم", perMinute: "في الدقيقة",
  perDay: "في اليوم", ok: "ضمن الحدود", near: "قريب من الحد",
  full: "عند الحد", refusing: "يرفض حتى {t}",
  cost: "التكلفة اليوم", byClient: "حسب العميل",
  byVendor: "حسب المورد", budget: "الميزانية",
  over: "تجاوز الميزانية", at80: "فوق ٨٠ بالمئة",
  grants: "أذونات توشك أن تنتهي", grantsNone: "لا إذن ينتهي قريباً.",
  days: "بقي {n} أيام", reads: "القراءة اليومية",
  rdone: "تمت", rpending: "تنتظر", rfailed: "فشلت",
  "rnot-connected": "غير موصول", openClient: "فتح",
  spend: "الإنفاق اليوم", noSpend: "لا إنفاق بعد.",
  alertsHint: "تنبيه واحد لكل سبب، يُرسل عبر المُخطِر.",
  queueHint: "العمق وأقدم وحدة لكل نوع.",
  rate: "من {n} تشغيلاً انتهت في آخر ساعة، فشل {f}.",
  vendorsHint: "استخدام كل مفتاح في الدقيقة وفي اليوم.",
  lowered: "خُفّض المعدل إلى {n}", readFrom: "قُرئت الحدود {d}",
  costHint: "بالدرهم مقابل كل ميزانية.", lapsed: "ينتهي خلال يوم",
  readsHint: "أرقام كل عميل لهذا اليوم.", sent: "أُرسل",
  failed: "لم يُسلَّم", refused: "غير موصول",
  failuresOf: "إخفاقات هذا العميل",
  clientLead: "إخفاقات عميل واحد وإنفاقه وأذوناته وقراءته اليومية.",
};

/** The words for a locale, with `{n}` style holes filled by `fill`. */
export const healthText = (l: Locale): HealthText =>
  ({ ...en, ...(l === "ar" ? ar : {}) });

export const fill = (s: string, v: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k] ?? ""));

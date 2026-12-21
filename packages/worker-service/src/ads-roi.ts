// What the month's ads report says about sales and enquiries (LEDGER
// 4un, 4ro). It reads the client's own recorded conversions (the
// conversions package) and recorded customer paths (the attribution
// package) for the plan's month and adds a few sentences to the report.
// The words follow the common results wording (rv-k-roi): say what was
// seen, by whom, over what period; name what is not known; an estimate
// says it is one, with its range and method; "brought", "returned" and
// "paid for" are never written, and no return figure is ever given.
import { attribute, type Credit, type Journey, type Method }
  from "@payroll/marketing-attribution";
import { check, ConversionEvent } from "@payroll/marketing-conversions";
import { addDays, gulfDate } from "./ads-core";
import type { Words } from "./ads-order-texts";
import type { AdsPlatform } from "./ads-ports";
import type { JobEnv } from "./jobs";

/** The client's recorded conversions and customer paths of one order. */
export const ROI_RECORDS = "ads-conversions";
export type RoiRecords = { events?: unknown[]; journeys?: unknown[] };

/** Fewer recorded results than this cannot be told from chance. */
export const ENOUGH = 30; // [judgment] small-sample-decisions
/** Credit is shared between places only from this many paths. */
export const SHARE_FROM = 10; // [judgment] small-sample-decisions

export type RoiBlock = {
  /** none: nothing recorded; few: under ENOUGH; enough: ENOUGH or more. */
  state: "none" | "few" | "enough";
  from: string; to: string;
  purchases: number; enquiries: number;
  /** Value of the purchases recorded in dirhams; null when none is. */
  valueAed: number | null;
  /** Purchases recorded in another currency, left out of the value. */
  otherCurrency: number;
  /** Records left out: not valid, outside the month, or repeated. */
  left: number;
  /** What the platforms showed as results in the same period. */
  platformResults: number;
  /** Customer paths that ended in a sale or enquiry. */
  paths: number;
  /** Per place, whole per cent of those paths, across the methods. */
  share: { place: string; low: number; high: number }[];
  /** The day after the report, from which recording is asked. */
  recordFrom: string;
  words: Words;
};

const METHODS: Method[] = ["first", "last", "linear", "timeDecay",
  "markov", "shapley"];
const PLATFORMS: AdsPlatform[] = ["meta", "tiktok", "google", "snapchat",
  "linkedin", "x", "pinterest"];
const NAMES: Record<AdsPlatform, Words> = {
  meta: { en: "Facebook and Instagram", ar: "فيسبوك وإنستغرام" },
  tiktok: { en: "TikTok", ar: "تيك توك" },
  google: { en: "Google", ar: "جوجل" },
  snapchat: { en: "Snapchat", ar: "سناب شات" },
  linkedin: { en: "LinkedIn", ar: "لينكدإن" },
  x: { en: "X", ar: "إكس" },
  pinterest: { en: "Pinterest", ar: "بنترست" } };
const OTHER: Words = { en: "other places", ar: "أماكن أخرى" };

const n = (v: number) => String(Math.round(v)).replace(
  /\B(?=(\d{3})+(?!\d))/g, ",");
const isPlatform = (s: string): s is AdsPlatform =>
  (PLATFORMS as string[]).includes(s);

/** The valid events of the month, each once (by id; a purchase also by
 * its transaction), and how many records were left out. */
function readEvents(raw: unknown[], from: string, to: string) {
  const seen = new Set<string>(), ok: ConversionEvent[] = [];
  let left = 0;
  for (const r of raw) {
    const p = ConversionEvent.safeParse(r);
    if (!p.success || check(p.data).length) { left++; continue; }
    const e = p.data, day = gulfDate(new Date(e.time * 1000).toISOString());
    const id = e.name === "purchase" && e.transactionId
      ? `t:${e.transactionId}` : `e:${e.eventId}`;
    if (day < from || day > to || seen.has(id) || seen.has(`e:${e.eventId}`)) {
      left++; continue;
    }
    seen.add(id); seen.add(`e:${e.eventId}`); ok.push(e);
  }
  return { ok, left };
}

const readPaths = (raw: unknown[]): Journey[] => raw.flatMap((r) => {
  const j = r as Partial<Journey> | null;
  if (!j || !Array.isArray(j.path) || j.path.length === 0
    || !j.path.every((x) => typeof x === "string")) return [];
  return [{ path: j.path, converted: j.converted === true }];
});

/** Per place, the share of converted paths under each method: the low
 * and the high, in whole per cent. Places that are not an ad platform of
 * the order are one, "other places". */
function shares(js: Journey[], platforms: string[]) {
  const rep = attribute(js), total = rep.conversions;
  const place = (c: string) => platforms.includes(c) ? c : "other";
  const sums = METHODS.map((m) => {
    const credit: Credit = rep.methods[m], sum: Record<string, number> = {};
    for (const [c, v] of Object.entries(credit)) {
      sum[place(c)] = (sum[place(c)] ?? 0) + v;
    }
    return sum;
  });
  // A method that gives a place nothing counts as 0 for it, so every
  // place has one value per method, however late it first appears.
  const by: Record<string, number[]> = {};
  for (const p of new Set(sums.flatMap((x) => Object.keys(x)))) {
    by[p] = sums.map((x) => (x[p] ?? 0) * 100 / total);
  }
  return Object.entries(by).map(([p, v]) => ({ place: p,
    low: Math.round(Math.min(...v)), high: Math.round(Math.max(...v)) }))
    .filter((s) => s.high > 0).sort((a, b) => b.high - a.high);
}

type Base = { client: string; order: string; from: string; to: string;
  rows: { platform: AdsPlatform; now: { results: number } }[] };

/** The block for one month: from the order's recorded conversions and
 * paths, beside what the platforms showed. */
export async function roiBlock(e: JobEnv, rep: Base, at: string):
Promise<RoiBlock> {
  const rec = await e.records.get<RoiRecords>(ROI_RECORDS,
    `${rep.client}/${rep.order}`);
  const { ok, left } = readEvents(rec?.events ?? [], rep.from, rep.to);
  const sale = ok.filter((x) => x.name === "purchase");
  const dirham = sale.filter((x) => x.currency === "AED");
  const enquiries = ok.filter((x) => x.name === "lead"
    || x.name === "signup").length;
  const js = readPaths(rec?.journeys ?? []);
  const paths = js.filter((j) => j.converted).length;
  const platforms = rep.rows.map((r) => r.platform as string);
  const counted = sale.length + enquiries;
  const state = counted === 0 ? "none" : counted < ENOUGH ? "few" : "enough";
  const block = { state, from: rep.from, to: rep.to, purchases: sale.length,
    enquiries, valueAed: dirham.length === 0 ? null
      : dirham.reduce((t, x) => t + (x.value ?? 0), 0),
    otherCurrency: sale.length - dirham.length, left,
    platformResults: rep.rows.reduce((t, r) => t + r.now.results, 0), paths,
    share: paths >= SHARE_FROM ? shares(js, platforms) : [],
    recordFrom: addDays(gulfDate(at), 1) } as Omit<RoiBlock, "words">;
  return { ...block, words: roiWords(block) };
}

/** The report with its sales and enquiries block. This is the one call
 * the month's report makes. */
export async function addRoi<R extends Base>(e: JobEnv, rep: R, at: string):
Promise<R & { roi: RoiBlock }> {
  return { ...rep, roi: await roiBlock(e, rep, at) };
}

const place = (p: string, l: "en" | "ar") =>
  isPlatform(p) ? NAMES[p][l] : OTHER[l];

function recorded(b: Omit<RoiBlock, "words">, l: "en" | "ar"): string {
  const bits: string[] = [];
  const dates = l === "en" ? `between ${b.from} and ${b.to}`
    : `بين ${b.from} و${b.to}`;
  const one = (k: number, a: string, b2: string) => k === 1 ? a : b2;
  if (b.purchases) bits.push(l === "en" ? `${n(b.purchases)} `
    + one(b.purchases, "purchase", "purchases")
    : b.purchases === 1 ? "عملية شراء واحدة"
      : `${n(b.purchases)} عمليات شراء`);
  if (b.enquiries) bits.push(l === "en" ? `${n(b.enquiries)} `
    + one(b.enquiries, "enquiry", "enquiries")
    : b.enquiries === 1 ? "استفسار واحد"
      : `${n(b.enquiries)} استفسارات`);
  const value = b.valueAed === null ? "" : l === "en"
    ? ` The purchases are recorded at AED ${n(b.valueAed)} in all.`
    : ` قيمة عمليات الشراء المسجلة ${n(b.valueAed)} درهماً في المجموع.`;
  const other = b.otherCurrency === 0 ? "" : l === "en"
    ? ` ${n(b.otherCurrency)} in another currency are left out of that.`
    : ` ${n(b.otherCurrency)} بعملة أخرى لا تدخل في هذا المبلغ.`;
  return (l === "en" ? ` Your records show ${bits.join(" and ")} ${dates}.`
    : ` تُظهر سجلاتكم ${bits.join(" و")} ${dates}.`) + value + other;
}

function sources(b: Omit<RoiBlock, "words">, l: "en" | "ar"): string {
  const counted = b.purchases + b.enquiries;
  return l === "en" ? ` The platforms showed ${n(b.platformResults)} `
    + `${b.platformResults === 1 ? "result" : "results"}; your records `
    + `show ${n(counted)}. They count differently, so we do not add them.`
    : ` أظهرت المنصات ${n(b.platformResults)} نتيجة، وتُظهر سجلاتكم `
    + `${n(counted)}. تحتسب كل جهة بطريقتها، لذلك لا نجمع بينهما.`;
}

function shareWords(b: Omit<RoiBlock, "words">, l: "en" | "ar"): string {
  if (b.paths < SHARE_FROM) return l === "en" ? " There are too few "
    + "recorded customer paths to share the credit between places."
    : " عدد مسارات العملاء المسجلة قليل جداً لتوزيع الفضل بين الأماكن.";
  const sep = l === "en" ? "; " : "؛ ";
  const list = b.share.map((s) => l === "en"
    ? `${place(s.place, l)}: about ${s.low}% to ${s.high}%`
    : `${place(s.place, l)}: نحو ${s.low}% إلى ${s.high}%`).join(sep);
  return l === "en" ? ` Our estimate of where your customers met you on `
    + `the way to a sale or enquiry, shared by six common methods and shown `
    + `as a range: ${list}. This shows the places along the way, not what `
    + "caused the sale or enquiry."
    : ` تقديرنا لأماكن لقاء عملائكم بكم في الطريق إلى الشراء أو الاستفسار، `
    + `موزعاً بست طرق شائعة ومعروضاً كنطاق: ${list}. يبيّن هذا الأماكن في `
    + "الطريق، لا ما تسبب في الشراء أو الاستفسار.";
}

/** The sentences, from the common results wording, in both languages. */
export function roiWords(b: Omit<RoiBlock, "words">): Words {
  const make = (l: "en" | "ar"): string => {
    if (b.state === "none") return l === "en" ? " Sales and enquiries "
      + "are not measurable yet: no valid record of them was found for "
      + `this month. To make it measurable, you will record each sale and `
      + `enquiry, and how each customer heard of you, from ${b.recordFrom}; `
      + "we will read it after four weeks."
      : " المبيعات والاستفسارات غير قابلة للقياس بعد: لم نجد سجلاً صالحاً "
      + "لها لهذا الشهر. لجعلها قابلة للقياس، ستسجلون كل عملية بيع "
      + "واستفسار وكيف عرفكم كل عميل، ابتداءً من "
      + `${b.recordFrom}؛ وسنقرأ ذلك بعد أربعة أسابيع.`;
    const few = b.state === "few" ? l === "en"
      ? ` There are too few results to tell from chance. We will look again `
        + "after next month's figures."
      : " النتائج قليلة جداً فلا نستطيع تمييزها عن الصدفة. سننظر فيها "
        + "مجدداً بعد أرقام الشهر القادم." : "";
    const cannot = l === "en" ? " We cannot say how much of this came "
      + "from the ads."
      : " لا نستطيع القول كم جاء من هذا من الإعلانات.";
    const left = b.left === 0 ? "" : l === "en"
      ? ` ${n(b.left)} ${b.left === 1 ? "record was" : "records were"} `
        + "left out: not valid, outside this month or repeated."
      : b.left === 1 ? " تُرك سجل واحد: غير صالح أو خارج هذا الشهر أو مكرر."
        : ` تُركت ${n(b.left)} سجلات: غير صالحة أو خارج هذا الشهر أو مكررة.`;
    return recorded(b, l) + sources(b, l) + shareWords(b, l) + few + cannot
      + left;
  };
  return { en: make("en"), ar: make("ar") };
}

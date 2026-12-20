// The ads order's preview door (LEDGER 4un, 4ry): the creatives are made
// once for a plan, and the plan, the creatives and the budget are mailed
// to the client at once with a preview link the client signs in to open.
// The client's acts (approve a creative, ask a revision, approve the
// money) are written by the app's signed-in door into `ads-act` and read
// back here, oldest first. A revision follows the engine's
// `decideRevision`: two rounds for each creative, then a new piece is
// offered. The creative maker is a model step, so it is a stand-in (4sm).
import { classifyByRules, decideRevision } from "@payroll/engine/marketing";
import { queueClientMessage, quoted } from "./client-messages";
import type {
  AdsAct, AdsCreative, AdsPlan, AdsPlatform, AdsPreviewPort, AdsShown,
} from "./ads-ports";
import type { JobEnv } from "./jobs";

export const SHOWN = "ads-shown", ACTS = "ads-act", ROUNDS = "ads-rounds",
  PIECES = "ads-pieces", ACT_ROWS = "ads-act-row";

/** Makes the creatives of a plan: one for each platform it holds. */
export type CreativeMaker = (client: string, order: string,
  plan: AdsPlan) => Promise<AdsCreative[]>;

type Env = Pick<JobEnv, "host" | "records">;
type Rounds = { piece: string; kind: "minor" | "full"; note: string;
  at: string; act?: string }[];

/** The recorded stand-in for the creative model: fixed wording for each
 * platform, in English and in Modern Standard Arabic (4sm, 4fq). */
export const standInCreatives: CreativeMaker = async (_c, _o, plan) =>
  plan.platforms.map((p) => ({ id: `cr-${p.platform}`,
    platform: p.platform, text: { en: "Fresh and made for you. Order "
      + "today.", ar: "طازج ومصنوع لكم. اطلبوا اليوم." } }));

/** The page the client opens after signing in; it holds no id of a
 * person and no price of ours. */
export const adsPreviewLink = (order: string, plan: string) =>
  `/ads-preview/${encodeURIComponent(order)}/${encodeURIComponent(plan)}`;

/** What the app's signed-in door writes when the client acts. An act
 * keeps its id: the same act written twice is one act. Each act is a
 * row of its own under its id, so two processes writing at once never
 * undo each other (a list read and written whole would lose one). */
export async function recordAdsAct(records: Env["records"],
  client: string, order: string, act: AdsAct): Promise<void> {
  await records.put(ACT_ROWS, `${client}/${order}/${act.id}`, act);
}

/** The acts of an order: the rows, and any kept before as one list. */
async function actsOf(records: Env["records"], client: string,
  order: string): Promise<AdsAct[]> {
  const key = `${client}/${order}`;
  const old = await records.get<AdsAct[]>(ACTS, key) ?? [];
  const rows = await records.list<AdsAct>(ACT_ROWS, `${key}/`);
  const seen = new Set<string>();
  return [...old, ...rows.map((r) => r.value)].filter((a) =>
    !seen.has(a.id) && !!seen.add(a.id));
}

const NAMES: Record<AdsPlatform, { en: string; ar: string }> = {
  meta: { en: "Meta", ar: "ميتا" }, tiktok: { en: "TikTok", ar: "تيك توك" },
  google: { en: "Google", ar: "غوغل" }, snapchat: { en: "Snapchat",
    ar: "سناب شات" }, linkedin: { en: "LinkedIn", ar: "لينكدإن" },
  x: { en: "X", ar: "إكس" }, pinterest: { en: "Pinterest", ar: "بينترست" } };

/** The mail: the plan, each ad's wording and the budget, at once. The
 * money is the client's own, paid to the platforms; no fee of ours. */
function planWords(plan: AdsPlan, cs: AdsCreative[]) {
  const line = (l: "en" | "ar") => plan.platforms.map((p) => l === "en"
    ? `${NAMES[p.platform].en} up to AED ${p.dailyAed} a day for `
      + `${p.days} days (AED ${p.totalAed})`
    : `${NAMES[p.platform].ar} بحد أقصى ${p.dailyAed} درهماً يومياً لمدة `
      + `${p.days} يوماً (${p.totalAed} درهماً)`);
  const ads = (l: "en" | "ar") => cs.map((c) =>
    `${NAMES[c.platform][l]}: ${quoted(c.text[l].replace(/[.!?؟]+$/, ""))}`);
  return {
    en: `Your ads plan is ready to see. Budget: AED ${plan.totalAed} in `
      + `all, from ${plan.startDate}: ${line("en").join("; ")}. Your ads: `
      + `${ads("en").join(" | ")}. Sign in and open the link to approve `
      + "an ad or tell us what to change. It is your own budget, paid to "
      + "the platforms; nothing is spent until you approve it.",
    ar: `خطة إعلاناتكم جاهزة للمعاينة. الميزانية ${plan.totalAed} درهماً `
      + `إجمالاً ابتداءً من ${plan.startDate}: ${line("ar").join("؛ ")}. `
      + `إعلاناتكم: ${ads("ar").join(" | ")}. ادخلوا وافتحوا الرابط `
      + "للموافقة على إعلان أو إخبارنا بما نغيّره. الميزانية ميزانيتكم "
      + "الخاصة وتُدفع للمنصات، ولن يُصرف شيء قبل موافقتكم." };
}

/** What the client hears of a revision: taken, or no more free rounds. */
const roundWords = (ok: boolean, n: number) => ok ? {
  en: `We are changing this ad as you asked (change ${n} of 2).`,
  ar: `نعدّل هذا الإعلان كما طلبتم (التعديل ${n} من 2).` } : {
  en: "This ad has had its two changes. We would be glad to make you a "
    + "new ad instead.",
  ar: "استُخدم تعديلا هذا الإعلان. يسعدنا أن نصنع لكم إعلاناً جديداً "
    + "بدلاً منه." };

export function adsPreviewOver(e: Env, make: CreativeMaker =
  standInCreatives, now: () => string = () => new Date().toISOString()):
  AdsPreviewPort {
  const mail = (client: string, key: string, w: {
    en: string; ar: string }, link?: string) => queueClientMessage(e, {
    client, key: `ads-preview/${key}`, kind: "stage", at: now(), ...w,
    ...(link ? { link } : {}) });
  return {
    async show(client, order, plan) {
      const key = `${client}/${plan.id}`;
      let shown = await e.records.get<AdsShown>(SHOWN, key);
      if (!shown) {
        const creatives = await make(client, order, plan);
        shown = { link: adsPreviewLink(order, plan.id), creatives };
        // The count first: a shown plan always has its pieces known.
        await e.records.put(PIECES, `${client}/${order}`,
          creatives.length);
        await e.records.put(SHOWN, key, shown);
      }
      await mail(client, `${order}/${plan.id}/shown`,
        planWords(plan, shown.creatives), shown.link);
      return shown;
    },
    async acts(client, order) {
      const all = await actsOf(e.records, client, order);
      // By the instant (an offset may differ); equal ones keep order.
      const t = (a: AdsAct) => Date.parse(a.at);
      return [...all].sort((a, b) => Number.isNaN(t(a) - t(b)) ? 0
        : t(a) - t(b));
    },
    async revise(client, order, creative, note, actId) {
      const key = `${client}/${order}`;
      const used = await e.records.get<Rounds>(ROUNDS, key) ?? [];
      // The same act again (a tick that failed after this write) is
      // the round it already is, never another.
      const done = actId === undefined ? -1
        : used.findIndex((u) => u.act === actId);
      if (done >= 0) return { ok: true, round: used.slice(0, done + 1)
        .filter((u) => u.piece === used[done]!.piece).length };
      const pieces = Math.max(1, await e.records.get<number>(PIECES,
        key) ?? 1);
      const kind = classifyByRules(note) === "full" ? "full" : "minor";
      const d = decideRevision({ pieces, used: used.map((u) => ({
        piece: u.piece, kind: u.kind })) }, creative, kind);
      const n = used.filter((u) => u.piece === creative).length;
      if (!d.ok) {
        await mail(client, `${order}/${creative}/no-more`,
          roundWords(false, n));
        return { ok: false, why: d.message };
      }
      await e.records.put(ROUNDS, key, [...used, { piece: creative,
        kind, note, at: now(), ...(actId === undefined ? {}
          : { act: actId }) }]);
      await mail(client, `${order}/${creative}/round-${n + 1}`,
        roundWords(true, n + 1));
      return { ok: true, round: n + 1 };
    },
  };
}

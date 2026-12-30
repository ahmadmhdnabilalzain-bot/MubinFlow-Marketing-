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
import { forecastLines } from "./ads-forecast";
import { adsLine, AR_SEMI } from "./ads-lines";
import type {
  AdsAct, AdsCreative, AdsPlan, AdsPlatform, AdsPreviewPort, AdsShown,
} from "./ads-ports";
import type { JobEnv } from "./jobs";
import { PLATFORM_NAMES } from "./platform-names";

export const SHOWN = "ads-shown", ACTS = "ads-act", ROUNDS = "ads-rounds",
  PIECES = "ads-pieces", ACT_ROWS = "ads-act-row";

/** Makes the creatives of a plan: one for each platform it holds. With
 * `change`, the one ad is written again as the client asked. */
export type CreativeMaker = ((client: string, order: string,
  plan: AdsPlan, change?: { note: string; old: AdsCreative;
    /** Who asks: the client, or the ads' blind reader. */
    from?: "reader" }) =>
  Promise<AdsCreative[]>) & {
  /** An ad that waited for its film's report, tried again. */
  sign?: (client: string, order: string, plan: AdsPlan,
    ad: AdsCreative) => Promise<AdsCreative>;
  /** The ad with what has come in since it was made (a film file). */
  fresh?: (client: string, order: string, ad: AdsCreative) =>
    Promise<AdsCreative> };

type Env = Pick<JobEnv, "host" | "records">;
type Rounds = { piece: string; kind: "minor" | "full"; note: string;
  at: string; act?: string }[];

/** The recorded stand-in for the creative model: fixed wording for each
 * platform, in English and in Modern Standard Arabic (4sm, 4fq). */
export const standInCreatives: CreativeMaker = async (_c, _o, plan) =>
  plan.platforms.map((p) => ({ id: `cr-${p.platform}`,
    platform: p.platform, text: adsLine("ads-preview.standIn") }));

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
export async function adsActsOf(records: Env["records"], client: string,
  order: string): Promise<AdsAct[]> {
  const key = `${client}/${order}`;
  const old = await records.get<AdsAct[]>(ACTS, key) ?? [];
  const rows = await records.list<AdsAct>(ACT_ROWS, `${key}/`);
  const seen = new Set<string>();
  return [...old, ...rows.map((r) => r.value)].filter((a) =>
    !seen.has(a.id) && !!seen.add(a.id));
}

// The preview speaks of the ad network (Meta), not of one app: the
// other names are the platforms' own, in Latin letters.
const NAMES: Record<AdsPlatform, { en: string; ar: string }> = {
  ...PLATFORM_NAMES, meta: { en: "Meta", ar: "Meta" } };

/** The mail: the plan, each ad's wording and the budget, at once. The
 * money is the client's own, paid to the platforms; no fee of ours. */
function planWords(plan: AdsPlan, cs: AdsCreative[]) {
  const line = (l: "en" | "ar") => plan.platforms.map((p) => adsLine(
    "ads-preview.platformLine", { name: NAMES[p.platform][l],
      daily: p.dailyAed, days: p.days, total: p.totalAed })[l]);
  // The closing full stop or question mark (Arabic ones as escapes).
  const film = (c: AdsCreative, l: "en" | "ar") => c.film
    ? ` (${adsLine("ads-preview.film", { link: c.film })[l]})` : "";
  const ads = (l: "en" | "ar") => cs.map((c) => `${NAMES[c.platform][l]}: `
    + quoted((c.text[l] || c.text.en || c.text.ar)
      .replace(/[.!?\u061F]+$/, "")) + film(c, l));
  const v = { total: plan.totalAed, start: plan.startDate };
  const w = adsLine("ads-preview.plan",
    { ...v, platforms: line("en").join("; "), ads: ads("en").join(" | ") },
    { ...v, platforms: line("ar").join(AR_SEMI),
      ads: ads("ar").join(" | ") });
  // the forecast table, estimates only, no source paths: in English in
  // both languages until its Arabic is gated (4wa)
  if (!plan.forecast) return w;
  // a platform's daily minimum is the team's to read: the client is told no
  // figure but their own budget's
  const platforms = plan.forecast.platforms.map(
    ({ minimum: _, ...p }) => p);
  const f = forecastLines({ ...plan.forecast, platforms }, false)
    .join("\n");
  return { en: `${w.en}\n\n${f}`, ar: `${w.ar}\n\n${f}` };
}

/** What the client hears of a revision: taken, or no more free rounds. */
const roundWords = (ok: boolean, n: number) => adsLine(
  ok ? "ads-preview.roundOk" : "ads-preview.roundOut", { n });

/** The key of the mail that shows a plan's ads to the client. */
export const adsShownKey = (order: string, plan: string): string =>
  `ads-preview/${order}/${plan}/shown`;

export function adsPreviewOver(e: Env, make: CreativeMaker =
  standInCreatives, now: () => string = () => new Date().toISOString()):
  AdsPreviewPort {
  const mail = (client: string, key: string, w: {
    en: string; ar: string }, link?: string) => queueClientMessage(e, {
    client, key: `ads-preview/${key}`, kind: "stage", at: now(), ...w,
    ...(link ? { link } : {}) });
  return {
    ...(make.sign ? { sign: make.sign } : {}),
    async show(client, order, plan, keep = []) {
      const key = `${client}/${plan.id}`;
      let shown = await e.records.get<AdsShown>(SHOWN, key);
      if (!shown) {
        const had = plan.platforms.flatMap((p) => keep.filter((c) =>
          c.platform === p.platform));
        const creatives = had.length === plan.platforms.length ? had
          : await make(client, order, plan);
        shown = { link: adsPreviewLink(order, plan.id), creatives };
        // The count first: a shown plan always has its pieces known.
        await e.records.put(PIECES, `${client}/${order}`,
          creatives.length);
        await e.records.put(SHOWN, key, shown);
      }
      // an ad that waits is not put to the client
      const ready = shown.creatives.filter((c) => !c.waiting);
      if (ready.length) {
        await queueClientMessage(e, { client,
          key: adsShownKey(order, plan.id), kind: "stage", at: now(),
          ...planWords(plan, ready), link: shown.link });
      }
      return shown;
    },
    async acts(client, order) {
      const all = await adsActsOf(e.records, client, order);
      // By the instant (an offset may differ); equal ones keep order.
      const t = (a: AdsAct) => Date.parse(a.at);
      return [...all].sort((a, b) => Number.isNaN(t(a) - t(b)) ? 0
        : t(a) - t(b));
    },
    async rewrite(client, order, old, note) {
      const made = await make(client, order, { id: `${order}-rewrite`,
        monthlyAed: 0, totalAed: 0, startDate: "", platforms: [{
          platform: old.platform, adAccountId: "", dailyAed: 0, days: 0,
          totalAed: 0 }] }, { note, old });
      const next = made.find((c) => c.platform === old.platform);
      if (!next) throw new Error("no new words were made");
      return { ...old, ...next, id: old.id };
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

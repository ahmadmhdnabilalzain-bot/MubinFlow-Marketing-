// The social content order on the production host (LEDGER 4re, 4qx,
// 4ry, 4gl). `SocialOrderPorts` made over the host's own stores: the
// orders and their facts are read from the sign-up book (the order, the
// verified payment event) and the client-brief document, never from a
// record the order keeps of itself; the client's approve and comment
// acts come from the app's own act source (`social-acts`, written by
// the client's screen), the same records the job settles. The maker,
// the senior seat, the repair, the revision and the zip are the seams
// the runner's wiring brings; with none, they say "not connected" and
// the order waits. Nothing here posts: the content package never posts.
import { marketingOrderBlock } from "./order-block";
import {
  marketingChatKey, marketingPositioningForSeats,
  type MarketingPositioning,
} from "@payroll/contract";
import { storeBriefConfirmed } from "@payroll/marketing-signup";
import {
  FIRST_DAY, recordsPorts, SPLIT, type ServiceRecords,
  type SocialFacts,
  type SocialOrderPorts, type SocialSeams,
} from "@payroll/marketing-worker-service";
import type { ProdHost } from "./build";
import { pgRecords } from "./kv";
import { profiled, profileRecords } from "./client-profile";
import {
  mixForForm, piecesForPackage, readSocialForm, socialFormRecords,
  type SocialForm,
} from "./social-form";
import { socialDialect } from "./social-dialect";
import { requestedLanguages }
  from "../../../tools/lib/social-languages.mjs";
import { briefFacts, plain, socialRules, type FactsBody }
  from "./social-brief-facts";

/** The service id of the content package at sign-up. */
export const SOCIAL_SERVICE = "organic-social";

/** Where the client's acts are: the host's database, where the app on
 * this host files them (its `host-prod.ts`), whatever folder is set. */
export function socialActRecords(h: ProdHost): ServiceRecords {
  return pgRecords(h.db, h.time.iso);
}

const off = (what: string) => async () => ({ ok: false as const,
  message: `${what} is not connected on this host` });

/** The seams of a host with no model wiring: the order waits. */
export const NO_SEAMS: SocialSeams = {
  makeSet: off("making"), deliver: off("delivery"),
  senior: async () => ({ ok: false, reasons: ["the senior seat is not "
    + "connected on this host"] }),
  repair: async (_c, _o, p) => p, revise: async (_c, _o, p) => p };

/** The pieces of a paid order: its `content` lines when the tier priced
 * them; else the smallest package, twice a week (4ci), over the days of
 * the order's period, and never fewer than one. */
export function piecesOf(o: { lines: { kind: string; quantity: number }[];
  period: { days: number } }): number {
  const n = o.lines.filter((l) => l.kind === "content")
    .reduce((t, l) => t + l.quantity, 0);
  if (n > 0) return n;
  return Math.max(1, Math.floor(2 * o.period.days / 7));
}

/** Whether a client's sector is regulated, as the profile says; a
 * profile that cannot be read counts as regulated (a person releases). */
const regulatedIn = (p: { regulated?: { verdict?: string } } | undefined) =>
  p?.regulated?.verdict !== "not-regulated";

type BriefBody = FactsBody & { positioning?: MarketingPositioning;
  sectorWords?: string; snapshot?: {
  tradeName?: string;
  serviceLines?: string[] }; businessGoal?: { quote?: string };
  brandAndAssets?: { toneOfVoiceObserved?: string;
    forbiddenClaims?: string[] };
  constraintsAndPermits?: { claimsRestrictions?: string[] };
  orderAnswers?: Record<string, string> };

/** The writer's brief from the body of a signed client brief: what the
 * client forbids travels with it. `client` names a brief with no name. */
export function briefOfBody(b: BriefBody, client: string) {
  const mustNotSay = socialRules(b.brandAndAssets?.forbiddenClaims ?? []);
  // rules on claims say what may be said too: kept apart, obeyed
  const claimRules = socialRules(
    b.constraintsAndPermits?.claimsRestrictions ?? []);
  const facts = briefFacts(b);
  return { business: b.snapshot?.tradeName ?? client,
    sector: b.sectorWords ?? (b.snapshot?.serviceLines ?? []).join("; "),
    goals: b.businessGoal?.quote ?? "",
    tone: plain(b.brandAndAssets?.toneOfVoiceObserved ?? ""),
    ...(mustNotSay.length ? { mustNotSay } : {}),
    ...(claimRules.length ? { claimRules } : {}),
    ...(Object.keys(facts).length ? { facts } : {}),
    ...(b.positioning
      ? { positioning: marketingPositioningForSeats(b.positioning) } : {}),
    ...(b.orderAnswers ? { orderAnswers: b.orderAnswers } : {}) };
}

const CONFIRMED = ["signed-off", "released"];

/** The order's signed-off brief document, if it has one. */
async function signedDoc(h: ProdHost, c: string, o: string) {
  const jobs = await h.ports.store.list(c, "job", (j) => j.order === o);
  const job = jobs.ok ? jobs.records[0]?.record : undefined;
  const docs = job ? await h.ports.store.list(c, "document", (d) =>
    d.jobNumber === job.number && d.envelope.artifact === "client-brief"
    && CONFIRMED.includes(d.envelope.status)) : undefined;
  return docs?.ok ? docs.records[docs.records.length - 1]?.record
    : undefined;
}

/** The order's own answers on its signed brief, as a block of a
 * writer's task; "" when there are none. */
export function orderAnswersBlock(h: ProdHost) {
  return async (c: string, o: string) => {
    const body = (await signedDoc(h, c, o))?.body as BriefBody | undefined;
    return marketingOrderBlock(body?.orderAnswers);
  };
}

/** The brief the writer and the seats are given, read from the order's
 * signed-off client-brief document (not from a record of the order). */
export function briefOfBook(h: ProdHost) {
  return async (c: string, o: string) => {
    const doc = await signedDoc(h, c, o);
    if (!doc) throw new Error(`order ${o}: no confirmed brief`);
    const forms = socialFormRecords(h);
    const asked = await askedLanguages(h, c, o,
      forms ? (await readSocialForm(forms, c, o))?.answers : undefined,
      doc.body);
    // 5bf: no social work starts until the client has said which
    // language (the ads order answers on its own form)
    // only a signup for another service answers elsewhere; with no
    // signup record at all, nobody has answered: hold and ask
    const order = await h.ports.store.get(c, "signup-order", o);
    if (!asked && !(order.ok && order.record.service !== SOCIAL_SERVICE)) {
      throw new Error(`order ${o}: the client has not said which `
        + "language they want; ask before any work starts");
    }
    // a dialect asked for goes to the writer, which holds (5bf)
    const dialect = await socialDialect(h.ports.store, forms, c, o);
    return profiled(profileRecords(h), h.ports.store, c,
      { ...briefOfBody(doc.body as BriefBody, c),
        ...(asked ? { languages: asked } : {}),
        ...(dialect ? { dialect } : {}) }, o);
  };
}

/** The caption gates' view of a brief: both languages only when asked
 * (none means English alone, 4yz). */
export const captionRulesOf = (b: { languages?: ("en" | "ar")[];
  mustNotSay?: string[] }) => ({ languages: b.languages ?? ["en" as const],
  never: b.mustNotSay ?? [], said: JSON.stringify({ ...b,
    mustNotSay: undefined, claimRules: undefined }) });

type Floor = { floor?: { language?: { value?: string } } };

/** What the client asked for (4yz), from the form, the order's chat and
 * the signed brief. The website study's languages are not a request. */
async function askedLanguages(h: ProdHost, c: string, o: string,
  form: SocialForm["answers"] | undefined, body: unknown) {
  const r = await h.ports.store.get(c, "intake-chat",
    marketingChatKey(c, "organic-social"));
  const chat = r.ok && r.record.order === o ? r.record : undefined;
  const fromSite = chat?.prefilled?.["language"] === "site-study";
  // 5bf: "English" on the form is an answer too, when nothing else says
  return requestedLanguages({ form: form?.languages,
    voice: form?.voiceover?.language,
    ...(fromSite ? {} : { chat: chat?.floor["language"]?.value,
      brief: (body as Floor).floor?.language?.value }) }) ?? form?.languages;
}

/** The runner's wiring: the seams, and (an older wiring) its own reader
 * of orders opened by the chat's hand-over, kept as a second source. */
type Wiring = SocialSeams & Partial<Pick<SocialOrderPorts, "orders"
  | "facts">>;

/** The production ports. `base` holds the seams (the runner's social
 * wiring), else none; `acts` and `settle` are over the act source. */
export function socialBookPorts(h: ProdHost, base?: Wiring):
SocialOrderPorts {
  const store = h.ports.store;
  const confirmed = storeBriefConfirmed(store);
  const seams: SocialSeams = base ?? NO_SEAMS;
  const acts = recordsPorts(socialActRecords(h), seams);
  const orderOf = async (c: string, o: string) => {
    const r = await store.get(c, "signup-order", o);
    return r.ok && r.record.service === SOCIAL_SERVICE
      ? r.record : undefined;
  };
  return { makeSet: seams.makeSet,
    // script-first (4xa): used once the seams carry them
    ...(seams.makePlan ? { makePlan: seams.makePlan } : {}),
    ...(seams.makeVideo ? { makeVideo: seams.makeVideo } : {}),
    ...(seams.filmPassed ? { filmPassed: seams.filmPassed } : {}),
    ...(seams.checkScript ? { checkScript: seams.checkScript } : {}),
    ...(seams.makeNext ? { makeNext: seams.makeNext } : {}),
    ...(seams.comments ? { comments: seams.comments } : {}),
    ...(seams.directions ? { directions: seams.directions } : {}),
    ...(seams.buyerGaps ? { buyerGaps: seams.buyerGaps } : {}),
    senior: seams.senior,
    // what a caption is checked against: the order's signed-off brief
    captionRules: async (c, o) => await orderOf(c, o)
      ? captionRulesOf(await briefOfBook(h)(c, o))
      : base?.captionRules?.(c, o),
    repair: seams.repair, revise: seams.revise, deliver: seams.deliver,
    acts: acts.acts, settle: acts.settle,
    bestHours: acts.bestHours!,
    orders: async (c) => {
      const r = await store.list(c, "signup-order",
        (x) => x.service === SOCIAL_SERVICE && x.replacedBy === undefined);
      const book = r.ok ? r.records.map((x) => x.record.id) : [];
      return [...new Set([...book, ...await base?.orders?.(c) ?? []])];
    },
    facts: async (c, o): Promise<SocialFacts> => {
      const order = await orderOf(c, o);
      // the chat's hand-over files its own record (size, sector flag);
      // its brief and paid marks are set by the confirm and the
      // verified call-back only, so either source may say yes
      const hand = await base?.facts?.(c, o).catch(() => undefined);
      if (!order && hand) return hand;
      if (!order) throw new Error(`no social order ${o}`);
      // only a verified event the call-back settled pays (4qx)
      const pays = await store.list(c, "signup-payment",
        (x) => x.order === o && x.kind === "paid");
      const acct = await store.get(c, "signup-account", c);
      const prof = await store.get(c, "profile", c);
      const form = await readSocialForm(pgRecords(h.db, h.time.iso), c, o);
      // the first day and the video split: the form's, or a later
      // change the client made on the app (4wm, 4wn)
      const ar = socialActRecords(h);
      const day = await ar.get<{ day: string }>(FIRST_DAY, `${c}/${o}`);
      const sp = await ar.get<{ motion: number; cinematic: number }>(SPLIT,
        `${c}/${o}`);
      const at = pays.ok ? pays.records.map((x) => x.record.at).sort()[0]
        : undefined;
      const split = sp ?? form?.videoSplit;
      const mix = form ? mixForForm({ package: form.package,
        ...(split ? { videoSplit: split } : {}) }) : undefined;
      return { briefConfirmed: hand?.briefConfirmed === true
          || await confirmed(c, { id: o }),
        paid: hand?.paid === true || (pays.ok && pays.records.length > 0
          && order.state === "paid"),
        ...(hand?.oneByOne ? { oneByOne: true } : {}),
        ...(await ar.get("client-away", c) ? { away: true } : {}),
        regulated: hand?.regulated ?? regulatedIn(prof.ok
          ? prof.record as never : undefined),
        count: hand?.count ?? (form ? piecesForPackage(form.package)
          : piecesOf(order)),
        ...(at && order.state === "paid" ? { paidAt: at } : {}),
        ...(day?.day ?? form?.firstDay ? { firstDay: day?.day
          ?? form!.firstDay! } : {}),
        ...(mix ? { perPeriod: mix } : {}),
        business: hand?.business ?? (acct.ok ? acct.record.business
          : c) };
    } };
}

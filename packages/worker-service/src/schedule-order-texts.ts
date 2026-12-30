// What the client of the scheduling and campaigns service is told, in
// English and in Arabic. Plain sentences: no ids, no rule numbers, no
// jargon (the outbox refuses them). Dates are Gulf dates (YYYY-MM-DD).
// The words are the `schedule-order` group of the client Arabic store
// (org/client-arabic/): the Arabic is shown once the group has its gate
// record (4me); until then the client reads the English.
import { dayIn, NAMES } from "./social-order-lines";
import { marketingClientLine, marketingClientLineHeld }
  from "@payroll/contract";

export type Words = { en: string; ar: string };

const say = (key: string, vars: Record<string, string | number> = {}):
  Words => marketingClientLine(`schedule-order.${key}`, vars);

export const linkAccounts = (links: string[]): Words => {
  const l = links.length === 0 ? { en: "", ar: "" }
    : links.slice(1).reduce<Words>((a, b) => ({
      en: say("listJoin", { a: a.en, b }).en,
      ar: say("listJoin", { a: a.ar, b }).ar }),
    { en: links[0]!, ar: links[0]! });
  return { en: say("linkAccounts", { links: l.en }).en,
    ar: say("linkAccounts", { links: l.ar }).ar };
};

export const payFirst = (): Words => say("payFirst");

export const calendarReady = (n: number, first: string): Words =>
  say("calendarReady", { n, first });


export const posted = (day: string, platform: string): Words => {
  const line = (lang: "en" | "ar") => say("postedOut", {
    day: dayIn(day, lang), platform: NAMES[platform] ?? platform });
  const ar = marketingClientLineHeld("schedule-order.postedOut")
    ? "en" : "ar";
  return { en: line("en").en, ar: line(ar).ar };
};

/** A line about one post, named in each language. */
const ofPost = (id: string, post: Words,
  vars: Record<string, string> = {}): Words => ({
  en: marketingClientLine(id, { ...vars, post: post.en }).en,
  ar: marketingClientLine(id, { ...vars, post: post.ar }).ar });

export const held = (post: Words, why: string): Words =>
  ofPost("schedule-order.heldPost", post, { why });
export const postYourself = (post: Words): Words =>
  ofPost("schedule-order.postYourself", post);
export const slotMoved = (post: Words, when: string): Words =>
  ofPost("schedule-order.slotMoved", post, { when });

export const tiktokChoices = (account: string): Words =>
  marketingClientLine("tiktok-choices.ask", { account });

export const partly = (post: Words, went: string,
  missed: string): Words =>
  ofPost("schedule-order.partlyPost", post, { went, missed });

export const campaignAsk = (aed: number, days: number): Words =>
  say("campaignAsk", { aed, days });

export const campaignNear = (spent: number, total: number): Words =>
  say("campaignNear", { spent, total });

export const campaignStopped = (total: number): Words =>
  say("campaignStopped", { total });

type Range = { from: string; to: string };
type Figures = { reach: number; engagements: number; posts: number;
  reachChange: number | null };

export const report = (g: Range, r: Figures): Words => {
  const vars = { from: g.from, to: g.to, posts: r.posts, reach: r.reach,
    engagements: r.engagements };
  return r.reachChange === null ? say("reportNoBase", vars)
    : say("report", { ...vars, reachChange: r.reachChange });
};

export const paidAndStarting = (): Words => say("paidAndStarting");

export const paidAndWaiting = (): Words => say("paidAndWaiting");

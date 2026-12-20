// What the client of the scheduling and campaigns service is told, in
// English and in Arabic. Plain sentences: no ids, no rule numbers, no
// jargon (the outbox refuses them). Dates are Gulf dates (YYYY-MM-DD).
import { marketingArabicIn } from "@payroll/contract/arabic-in";
import arGroup from
  "../../../org/client-arabic/groups/worker-service-schedule-order-texts.json";
const arIn = marketingArabicIn("worker-service-schedule-order-texts", arGroup);
export type Words = { en: string; ar: string };

export const linkAccounts = (links: string[]): Words => ({
  en: "To start, link your own accounts with one tap each: "
    + `${links.join(", ")}. We only ask for the right to post.`,
  ar:
    arIn("k001",
      "To start, link your own accounts with one tap each: "
    + `${links.join(", ")}. We only ask for the right to post.`,
      { s0: links.join("\u060c ") }) });

export const payFirst = (): Words => ({
  en: "Your scheduling service starts once the payment is made. Nothing "
    + "is posted before then.",
  ar:
    arIn("k002",
      "Your scheduling service starts once the payment is made. Nothing "
      + "is posted before then.") });

export const calendarReady = (n: number, first: string): Words => ({
  en: `Your posting calendar is ready: ${n} posts, the first on ${first}. `
    + "Each one goes out only after you approve it.",
  ar:
    arIn("k003",
      `Your posting calendar is ready: ${n} posts, the first on ${first}. `
    + "Each one goes out only after you approve it.",
      { s0: n, s1: first }) });

export const silenceReminder = (id: string, by: string): Words => ({
  en: `The post "${id}" waits for you. If we hear nothing by ${by} it `
    + "goes out as approved. Sign in to approve it or ask for a change.",
  ar:
    arIn("k004",
      `The post "${id}" waits for you. If we hear nothing by ${by} it `
    + "goes out as approved. Sign in to approve it or ask for a change.",
      { s0: id, s1: by }) });

export const posted = (id: string, when: string): Words => ({
  en: `The post "${id}" is scheduled for ${when} (Gulf time) on your `
    + "own account.",
  ar:
    arIn("k005",
      `The post "${id}" is scheduled for ${when} (Gulf time) on your `
    + "own account.",
      { s0: id, s1: when }) });

export const held = (id: string, why: string): Words => ({
  en: `The post "${id}" was not sent: ${why}. We are fixing it.`,
  ar:
    arIn("k006",
      `The post "${id}" was not sent: ${why}. We are fixing it.`,
      { s0: id, s1: why }) });

export const campaignAsk = (aed: number, days: number): Words => ({
  en: `We suggest boosting one post for ${days} days at AED ${aed} a day, `
    + "from your own ad account. Nothing is spent until you approve it.",
  ar:
    arIn("k007",
      `We suggest boosting one post for ${days} days at AED ${aed} a day, `
    + "from your own ad account. Nothing is spent until you approve it.",
      { s0: days, s1: aed }) });

export const campaignNear = (spent: number, total: number): Words => ({
  en: `Your campaign has used AED ${spent} of the AED ${total} you `
    + "approved. It stops at the full amount.",
  ar:
    arIn("k008",
      `Your campaign has used AED ${spent} of the AED ${total} you `
    + "approved. It stops at the full amount.",
      { s0: spent, s1: total }) });

export const campaignStopped = (total: number): Words => ({
  en: `Your campaign reached the AED ${total} you approved and was paused.`,
  ar:
    arIn("k009",
      `Your campaign reached the AED ${total} you approved and was paused.`,
      { s0: total }) });

type Range = { from: string; to: string };
type Figures = { reach: number; engagements: number; posts: number;
  reachChange: number | null };

export const report = (g: Range, r: Figures): Words => {
  const en = r.reachChange === null
    ? "there is no earlier period to compare with"
    : `reach changed by ${r.reachChange} per cent against the period `
      + "before we started";
  const ar = r.reachChange === null ?
    arIn("k010", "there is no earlier period to compare with")
    :
      arIn("k011",
        `reach changed by ${r.reachChange} per cent against the period `
      + `before we started`,
        { s0: r.reachChange });
  return {
    en: `Your report for ${g.from} to ${g.to}: ${r.posts} posts, `
      + `reach ${r.reach}, ${r.engagements} engagements; ${en}.`,
    ar:
      arIn("k012",
        `Your report for ${g.from} to ${g.to}: ${r.posts} posts, `
      + `reach ${r.reach}, ${r.engagements} engagements; ${en}.`,
        { s0: g.from, s1: g.to, s2: r.posts, s3: r.reach, s4: r.engagements,
          s5: ar }) };
};

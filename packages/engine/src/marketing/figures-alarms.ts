// Alarms: what raises one, who answers, and when it goes up a level.
// An alarm is raised once for its kind and subject; the account manager
// answers within one business day with an action or a reason; an
// unanswered alarm goes to the operations manager.
import type { MarketingAlarm, MarketingAlarmKind } from "@payroll/contract";
import { marketingIsWorkingDay } from "./schedule-days";

/** The words the client reads for each kind of alarm. */
export function marketingAlarmWords(kind: MarketingAlarmKind,
  what: string): string {
  switch (kind) {
    case "post-behind": return `A post did less than your own posts of `
      + `its kind usually do (${what}). Your account manager is looking at `
      + "why and will say what changes.";
    case "week-behind": return `This week ran under the path to your `
      + `target (${what}). Your account manager is reviewing the plan.`;
    case "days-not-read": return "We could not read your figures for "
      + `three days running (${what}). We are retrying and checking the `
      + "link to your account.";
    case "grant-lapse": return `The access you gave us for ${what} is `
      + "about to end. Please renew it so we can keep reading your figures.";
    case "spend-pace": return `Ad spend is off the planned pace (${what}). `
      + "Your account manager is checking the budget settings.";
    case "spend-daily-cap": return `A day's ad spend passed its cap `
      + `(${what}). Your account manager is checking why.`;
    case "spend-lifetime-cap": return `Ad spend is near or past the `
      + `campaign's total budget (${what}). We will confirm before more runs.`;
    case "spend-cost-rise": return `The cost of each result rose against `
      + `the usual level (${what}). Your account manager is reviewing it.`;
    case "spend-no-conversions": return `Ads spent money with no `
      + `conversions recorded (${what}). We are checking the ads and tracking.`;
    case "rounds-near": return "A piece is close to the number of "
      + `feedback rounds in your proposal (${what}). Your account manager `
      + "will help you make the most of the rounds left.";
    case "rounds-limit": return "A piece has used the feedback rounds in "
      + `your proposal (${what}). There is no third round; tell us what `
      + "to adjust in the concept you picked and we will do it now.";
    case "talk-held": return `A matter of yours is waiting on our team `
      + `(${what}). Your account manager has been told.`;
  }
}

/** The Gulf offset in hours. */
const GULF = 4;

/** The instant an answer is due: one business day after raising. A day
 * that falls on the Gulf weekend or a UAE public holiday moves to the
 * next working day at the same Gulf hour. */
export function marketingAnswerBy(raisedAt: string): string {
  let t = Date.parse(raisedAt) + 86_400_000;
  while (!marketingIsWorkingDay(
    new Date(t + GULF * 3_600_000).toISOString().slice(0, 10))) {
    t += 86_400_000;
  }
  return new Date(t).toISOString();
}

/** Alarms open and past their time, to go to the operations manager. */
export function marketingAlarmsToEscalate(alarms: readonly MarketingAlarm[],
  now: string): MarketingAlarm[] {
  return alarms.filter((a) => a.answer === undefined
    && a.closedAt === undefined && a.escalatedAt === undefined
    && a.answerBy <= now);
}

/** Alarms still open (no answer), oldest first. */
export const marketingOpenAlarms = (alarms: readonly MarketingAlarm[]) =>
  alarms.filter((a) => a.answer === undefined && a.closedAt === undefined)
    .sort((a, b) => a.raisedAt < b.raisedAt ? -1 : 1);

/** A grant lapses soon when it ends within this many days. */
export const MARKETING_GRANT_WARNING_DAYS = 7;

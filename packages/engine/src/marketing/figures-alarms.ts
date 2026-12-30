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
<<<<<<< HEAD
    case "talk-held": return what.endsWith(", your answer")
      ? `We are waiting for your answer (${what.slice(0, -13)}).`
      : `A matter of yours is waiting on our team (${what}). Your account `
        + "manager has been told.";
||||||| merged common ancestors
=======
    case "price-stale": return `We could not read the public figures `
      + `(${what}). We will ask you for them.`;
>>>>>>> origin/claude/w-fourth-join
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

/** A row is open until it is closed: what is said on it stands beside. */
export const marketingRowOpen = (a: MarketingAlarm) =>
  a.closedAt === undefined;

/** Rows only the thing they name ends: the records, the set-up, the chat,
 * the price, the packs of a task's work. */
const STANDS_UNTIL_MENDED =
  /^(setup|lost|chat|order-file|unpriced|services) /;

/** A held row words do not finish: a budget's needs its figure, a
 * client's row its answer, a fault its mending. */
const wordsEndNothing = (a: MarketingAlarm) => a.agreedAed !== undefined
  || (a.kind === "talk-held" && ((a.shelf === "client-words"
    && !/^(maker|ceiling) /.test(a.subject))
    || STANDS_UNTIL_MENDED.test(a.subject)));

/** Whether the row still waits for someone. On a held row the account
 * manager's words alone end nothing (a figures alarm is answered by its
 * action or reason); a declared reply, a held talk's way out, a goOn or
 * the operations manager's own answer end the waiting. */
export function marketingRowWaits(a: MarketingAlarm): boolean {
  if (!marketingRowOpen(a)) return false;
  if (a.answer === undefined) return true;
  return !a.answer.reply && a.answer.by === "account-manager"
    && wordsEndNothing(a);
}

/** Whether both managers were silent on it, so that it is a person's: sent
 * up a business day ago and still waiting, or the operations manager too
 * answered only in words. */
export function marketingRowAtPerson(a: MarketingAlarm,
  now: string): boolean {
  if (!marketingRowOpen(a) || a.escalatedAt === undefined
    || a.answer?.reply) return false;
  if (a.answer?.by === "operations-manager") return wordsEndNothing(a);
  return marketingRowWaits(a) && marketingAnswerBy(a.escalatedAt) <= now;
}

/** Alarms waiting past their time, to go to the operations manager. */
export function marketingAlarmsToEscalate(alarms: readonly MarketingAlarm[],
  now: string): MarketingAlarm[] {
  return alarms.filter((a) => marketingRowWaits(a)
    && a.escalatedAt === undefined
    // a reply's row is asked on its own clock and never sent up
    && a.draft === undefined && a.waits === undefined
    && a.answerBy <= now);
}

/** Alarms still waiting, oldest first. */
export const marketingOpenAlarms = (alarms: readonly MarketingAlarm[]) =>
  alarms.filter(marketingRowWaits)
    .sort((a, b) => a.raisedAt < b.raisedAt ? -1 : 1);

/** A grant lapses soon when it ends within this many days. */
export const MARKETING_GRANT_WARNING_DAYS = 7;

// Approve: the client's own yes on the list and the brief as they stand.
// Paid comes first; one press after an old yes passes what a first yes
// passes.
import { marketingOwedOnce, marketingRecheck } from "./intake-recheck";
import { marketingAfterYes } from "./intake-after";
import { marketingLinesAsked, marketingLogoUnfiled }
  from "./intake-lines";
import { marketingLogoHoldsOf } from "./intake-logo";
import { marketingAdded } from "./intake-added";
import {
  marketingReadingsLaid, marketingUnreadRows, marketingStale,
} from "./intake-unread";
import {
  marketingStandingPrint, marketingUnreadYet, marketingVerdictStands,
} from "./intake-verdict";
import { marketingMustRuled } from "./must-rulings";
import { MarketingIntakeChatState } from "@payroll/contract";
import { marketingOk, marketingRefuse } from "../ports";
import { marketingChatCore } from "./intake-chat-core";
import {
  marketingChatClean, marketingChatMissing, marketingChatProblems,
  marketingChatReviewed,
} from "./intake-chat-fields";
import {
  MARKETING_LIST_CHANGED, MARKETING_NOT_YET, MARKETING_PRESS_AGAIN,
  marketingDeliverablesHash, marketingIntakeSet, marketingIsConfirmWord,
} from "./intake-chat-sets";
import { marketingFormFiled } from "./intake-chat-order-form";
import { marketingBriefHash } from "./intake-chat-brief";
import { marketingSiteKept } from "./intake-chat-study";
import {
  MARKETING_COLLEAGUE_OPEN, marketingColleagueOpen,
} from "./intake-chat-colleague";
import { marketingSocialOpen } from "./intake-chat-social";
import { marketingYesOnOrder } from "./intake-chat-yes";
import { MARKETING_SAFE_ROAD } from "./intake-chat-watch";
import { stamp } from "./intake-chat-turn";
import type { MarketingIntakeChatDeps } from "./intake-chat-types";

const ONE_MORE = "We need one more answer before you approve: please "
  + "look at our last message in the chat.";

const MARKETING_UNANSWERED = "We have not answered your last message "
  + "yet. Press Approve once we have.";

const LOGO_OWED = "still needed before you pay: your logo file";

const NO_REVIEW = "no recorded yes of the reviewer for this brief";

/** What is still missing, by name, as the client may read it. */
const lacking = (st: MarketingIntakeChatState, problems: string[]) =>
  [...new Set([...marketingLogoHoldsOf(st),
    ...problems.filter((p) => p.startsWith("still needed"))])];

const MARKETING_PAID = "This order is paid: there is nothing more to "
  + "approve.";

const MARKETING_BRIEF_MOVED = "The brief has changed since this page "
  + "was opened. Read it again, then say yes.";

/** What the caller's page showed: the list's print, or that it shows
 * none. Left out, the list is asked again. */
export const MARKETING_NO_LIST_SHOWN = { noList: true } as const;
export type MarketingShownList = string | typeof MARKETING_NO_LIST_SHOWN;

export function marketingConfirm(d: MarketingIntakeChatDeps,
  d2: { core: ReturnType<typeof marketingChatCore>;
    after: ReturnType<typeof marketingAfterYes>;
    words: (client: string, words: string) => Promise<any> }) {
  const { load, save, keep, advance, socialOf } = d2.core;
  const { after } = d2;
  /** The chat already confirmed by this same yes. */
  const already = async (ref: string, hash: string | undefined) => {
    const now = await load(ref);
    return now.ok && now.record.status !== "open"
      && (!hash || now.record.briefYes?.hash === hash)
      ? marketingOk({ state: now.record, say: "" }) : undefined;
  };

  /** The client confirms the list: one click on Approve (`click`),
   * or a yes in the set's confirming word or a short synonym ("yes",
   * "ok", "approve", "نعم", "موافق"). The reviewer's yes must stand
   * for this brief and the word is taken on the deliverable list as
   * it now is. `shown` is the print of the list the client's page
   * showed: an answer to an older list confirms nothing, and a caller
   * that shows no list says so. `who` says who said yes and the print
   * of the whole brief they saw. The turn keeps the exact words and
   * the time. */
  return async function confirm(client: string, typed: string, click = false,
    shown?: MarketingShownList,
    who: { by?: string | undefined; seen?: string | undefined } = {}) {
    let held = await load(client);
    const at = await stamp(d.ports);
    if (!held.ok || !at) return marketingRefuse("no-chat", "no chat");
    // words in any box are kept on the reply's road; only a yes is a yes
    const yesWord = click || marketingIsConfirmWord(
      marketingIntakeSet(held.record.service), typed);
    if (!yesWord) return d2.words(client, typed);
    // a second yes on a brief already approved is answered yes
    if (held.record.status !== "open"
      && !marketingOwedOnce(held.record)) {
      const had = await already(client, who.seen);
      if (had) return had;
      // reopened from elsewhere since: this yes is read on the chat as
      // it stands now, and passes what any yes passes
      const now = await load(client);
      if (now.ok && now.record.status === "open") held = now;
    }
    // paid comes first: nothing of a paid order is read or opened
    const order = await d.ports.store.get(held.record.client,
      "signup-order", held.record.order);
    if (!order.ok && order.code !== "not-found") {
      return marketingRefuse("store-failed", order.message);
    }
    if (held.record.confirmedAt && order.ok
      && order.record.state === "paid") {
      return marketingRefuse("not-ready", MARKETING_PAID);
    }
    let st = await marketingMustRuled(d.ports.store, held.record);
    // a file a dead run left unread is filed before any yes
    const stale = marketingStale(d, st, at);
    if (stale.length > 0) {
      await marketingUnreadRows(d.ports.store, st, stale, at);
      const filed = await marketingAdded({ load, save }, client,
        (now) => marketingReadingsLaid(now, stale, at));
      if (!filed.ok) return marketingRefuse("store-failed",
        filed.message);
      // the turn runs on, so the client is asked without writing
      if (filed.state.status === "open") {
        await advance(filed.state, structuredClone(filed.state));
      }
      return marketingRefuse("not-ready", MARKETING_NOT_YET);
    }
    const unread = marketingUnreadYet(st);
    if (unread.length > 0) {
      return marketingRefuse("not-ready", "We are still reading your "
        + `file (${unread.join(", ")}). Press Approve once we have.`);
    }
    if (st.safeRoad) {
      return marketingRefuse("safe-road", MARKETING_SAFE_ROAD);
    }
    const set = marketingIntakeSet(st.service);
    const problems = marketingChatProblems(st, true);
    const sa = await socialOf(st);
    if (sa) problems.push(...marketingSocialOpen(sa));
    if (!marketingChatReviewed(st)) problems.push(NO_REVIEW);
    const said = click ? "[the client pressed Approve]"
      : marketingChatClean(typed);
    const owed = marketingOwedOnce(st);
    if (!owed && st.status !== "open" || st.deliverables === undefined) {
      return marketingRefuse("not-ready", MARKETING_NOT_YET);
    }
    if (shown !== MARKETING_NO_LIST_SHOWN
      && shown !== st.deliverables.sha256) {
      return marketingRefuse("list-changed", MARKETING_LIST_CHANGED);
    }
    // a page left open shows an older brief: its yes is not for this
    const moved = () => who.seen !== undefined && who.seen !== ""
      && who.seen !== marketingBriefHash(st);
    if (owed) {
      if (moved()) {
        return marketingRefuse("not-ready", MARKETING_BRIEF_MOVED);
      }
      if (await marketingColleagueOpen(d.ports.store, st)) {
        return marketingRefuse("not-ready", MARKETING_COLLEAGUE_OPEN);
      }
      // one press passes what a first yes passes of everything the
      // client brings or confirms; our own notes are not asked again
      const short = [...marketingChatMissing(st),
        ...Object.keys(st.prefilled ?? {}), ...lacking(st, problems),
        ...(sa ? marketingSocialOpen(sa) : []),
        ...(marketingLogoUnfiled(st) ? [LOGO_OWED] : [])];
      const read = short.length > 0 ? "short"
        : await marketingRecheck(d, st, at);
      if (read !== "short" && "unread" in read) {
        await save({ ...st, silences: read.unread }, held.record);
        return marketingRefuse("press-again", MARKETING_PRESS_AGAIN);
      }
      if (read !== "short") return keep(read, held.record);
      const why = [ONE_MORE, ...lacking(st, [...problems, ...short])]
        .join(" ");
      const back = await after.shut(client, ONE_MORE);
      if (!back.ok) return back;
      await advance(back.record, back.record);
      return marketingRefuse("not-ready", why);
    }
    if (!st.ready && st.turns.at(-1)?.from === "client") {
      return marketingRefuse("not-ready", MARKETING_UNANSWERED);
    }
    if (!st.ready || problems.length > 0 || !marketingVerdictStands(st)) {
      // the client is told by name what is still missing
      return marketingRefuse("not-ready",
        [MARKETING_NOT_YET, ...lacking(st, problems)].join(" "));
    }
    if (await marketingColleagueOpen(d.ports.store, st)) {
      return marketingRefuse("not-ready", MARKETING_COLLEAGUE_OPEN);
    }
    if (moved()) {
      return marketingRefuse("not-ready", MARKETING_BRIEF_MOVED);
    }
    const hash = marketingBriefHash(st);
    const unfiled = await marketingFormFiled(d.forms, st);
    if (unfiled) return marketingRefuse("not-ready", unfiled);
    await marketingSiteKept(d.ports, st, at);
    const list = st.deliverables;
    const yes = { at, by: who.by ?? client, hash };
    const ad = st.service === "paid-social"
      ? Number(st.orderForm?.["monthlyAdBudgetAed"]) : 0;
    const agreed = ad > 0 && Number.isInteger(ad) ? ad : undefined;
    if (!await marketingYesOnOrder(d.ports.store, st.client, st.order,
      yes, st.orderForm, agreed)) {
      return await already(client, hash) ?? marketingRefuse(
        "store-failed", "your yes was not kept: say yes again");
    }
    const agreedState: typeof st = { ...st, status: "confirmed",
      confirmedAt: at,
      confirmedLines: marketingLinesAsked(st),
      briefYes: { order: st.order, ...yes },
      deliverables: { ...list, confirmedAt: at,
        confirmedSha256: marketingDeliverablesHash(list.list) },
      turns: [...st.turns, { from: "client", text: said, at,
        ...(click ? { event: true as const } : {}) }] };
    // their yes is the one thing added to what the verdict read
    const done = await keep({ ...agreedState, review: { ...st.review!,
      print: marketingStandingPrint(agreedState) } }, held.record);
    return done.ok ? done : await already(client, hash) ?? done;
  };
}

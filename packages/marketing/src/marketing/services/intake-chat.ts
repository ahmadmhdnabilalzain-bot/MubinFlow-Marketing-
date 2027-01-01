/** Files one chat's record holds (the contract's ceiling). */
const UPLOADS_HELD = 40;

// The intake chat (LEDGER 4lm, 4lq, 4ls): a web agency's discovery
// meeting held by the client-onboarding agent. The agent decides every
// question and writes the draft brief in its own headings. The code
// holds only the gates: the floor facts, the survey of the client's
// own site for an upgrade, a second agent's recorded yes on the brief
// as it now stands (its gaps go back to the first agent, which asks in
// its own words), and the client's confirmation before the signing.
import { marketingOwedOnce, marketingRecheck } from "./intake-recheck";
import { marketingAdded, marketingSpoken } from "./intake-added";
import { marketingReadingsLaid, marketingUnreadRows,
  marketingStale, type MarketingReading } from "./intake-unread";
import { marketingStandingPrint, marketingUnreadYet,
  marketingVerdictStands }
  from "./intake-verdict";
import { marketingLinesAsked } from "./intake-lines";
import { marketingMustRuled } from "./must-rulings";
import { marketingHolding } from "./chat-once";
import { marketingLogoHoldsOf } from "./intake-logo";
import { marketingCardRefusal } from "./card-words";
import { marketingChatHeard } from "./chat-silence";
import { marketingReadFile, marketingStoreFile }
  from "./intake-chat-file";
import {
  MarketingIntakeChatState, marketingChatRef, marketingChatSplit,
  type MarketingIntakeService, type MarketingIntakeUpload,
  type MarketingSignedIntake,
} from "@payroll/contract";
import {
  marketingPrefillFromProfile, marketingProfileLinks,
} from "./intake-chat-profile";
import { marketingOk, marketingRefuse } from "../ports";
import { marketingChatCore, marketingChatUnheld } from "./intake-chat-core";
import {
  marketingChatClean, marketingChatProblems, marketingChatReviewed,
  marketingChatScenario,
} from "./intake-chat-fields";
import {
  marketingPackNotes, marketingWordParts, marketingWords,
  marketingWordTurns,
} from "./chat-words";
import { marketingPrefillAtStart } from "./intake-chat-prefill";
import {
  MARKETING_CONFIRM_HINT, MARKETING_LIST_CHANGED, MARKETING_NOT_YET,
  marketingDeliverablesHash,
  marketingIntakeSet, marketingIsConfirmWord,
} from "./intake-chat-sets";
import { marketingMarkUploads } from "./consent-mark";
import { marketingFormFiled } from "./intake-chat-order-form";
import { marketingBriefHash } from "./intake-chat-brief";
import { marketingSiteKept } from "./intake-chat-study";
import {
  MARKETING_COLLEAGUE_OPEN, marketingColleagueOpen,
} from "./intake-chat-colleague";
import { marketingSocialOpen } from "./intake-chat-social";
import { marketingSignIntake } from "./intake-chat-sign";
import { marketingReopenedState } from "./intake-chat-reopened";
import {
  marketingYesOnOrder,
} from "./intake-chat-yes";
import { marketingRoadLeft, marketingRoadWaits }
  from "./intake-road-again";
import { MARKETING_NOT_RELEASED } from "./intake-release";
import { MARKETING_SAFE_ROAD } from "./intake-chat-watch";
import { stamp } from "./intake-chat-turn";
import { marketingScrubbed } from "./intake-scrub";
import type { MarketingIntakeChatDeps } from "./intake-chat-types";

export type {
  MarketingIntakeAgent, MarketingIntakeAgentInput,
  MarketingIntakeChatDeps, MarketingIntakeLooker, MarketingIntakeReviewer,
  MarketingIntakeReviewerInput, MarketingIntakeVerdict,
} from "./intake-chat-types";
export {
  marketingBrowser, marketingBrowseCount, MARKETING_PAGE_PART,
  type MarketingBrowser, type MarketingBrowseAnswer,
  type MarketingBrowserConfig, type MarketingPicture,
  type MarketingListedPlace, type MarketingListingFinder,
  type MarketingChatSearch,
} from "./intake-chat-browse";

export function marketingIntakeChat(d: MarketingIntakeChatDeps) {
  const { load, save, keep, advance, socialOf, surveyed, open } =
    marketingChatCore(d);
  /** A reopening takes the client's yes away: its page closes before
   * the agent is asked. Any other loss is seen when the record is saved. */
  const notTaken = async () => {
    const why = await d.beforeChange?.();
    return why ? marketingRefuse("payment-page-open", why) : null;
  };

  /** What the client sent, added to their chat whatever became of it. */
  const spoken = (chat: { reopen: (ref: string, why: string) =>
    Promise<{ ok: boolean }> }, ref: string, at: string,
  change: Parameters<typeof marketingSpoken>[2]) => marketingSpoken({
    io: { load, save }, store: d.ports.store, at,
    reopen: (why) => chat.reopen(ref, why) }, ref, change);

  return {
    /** Opens the chat of an order; the agent speaks first. */
    async start(i: { client: string; order: string;
      service: MarketingIntakeService; product?: string | undefined }) {
      if ((await d.release?.({ client: i.client }))?.length) {
        return marketingRefuse("not-released", MARKETING_NOT_RELEASED);
      }
      const at = await stamp(d.ports);
      if (!at) return marketingRefuse("no-clock", "no clock");
      const held = await load(marketingChatRef(i.client, i.service));
      if (held.ok && held.record.order === i.order) {
        return marketingRefuse("exists", "the chat of this service is "
          + "open");
      }
      // the same service bought again: what they said stays, and this
      // order gets its own yes (the earlier one keeps its own)
      if (held.ok) {
        const road = held.record.safeRoad;
        if (road && !road.passed) {
          return marketingRoadWaits(d.ports.store, save, held.record,
            i.order, at, []);
        }
        return advance(marketingRoadLeft(held.record, i.order, at),
          held.record);
      }
      const pre = await marketingPrefillAtStart(d.ports, i.client,
        i.service, at);
      const st0 = MarketingIntakeChatState.parse({ client: i.client,
        order: i.order, service: i.service, status: "open",
        ...(i.product ? { product: i.product } : {}),
        scenario: null, ready: false, turns: [], floor: pre.floor,
        ...(Object.keys(pre.prefilled).length > 0
          ? { prefilled: pre.prefilled } : {}),
        brief: {}, briefVersion: 0, uploads: [], study: null,
        startedAt: at });
      const begun = await marketingPrefillFromProfile(d.profile, st0, at);
      const first = pre.site === null ? begun
        : await surveyed(begun, pre.site, at);
      return advance({ ...first, scenario: marketingChatScenario(first) },
        null);
    },
    /** The client says something; the agent answers. */
    async reply(client: string, words: string) {
      const card = marketingCardRefusal(words);
      if (card) return card;
      const had = await load(client);
      const road = had.ok ? had.record.safeRoad : undefined;
      // a new order waits on the hand-over: the words are kept with it
      const waits = road?.again && !road.passed ? road.again : undefined;
      const held = waits && had.ok ? had : await open(client);
      const at = await stamp(d.ports);
      if (!held.ok) return held;
      const safe = marketingScrubbed(words);
      const said = at ? marketingHolding(marketingWordTurns(
        "client" as const, safe.words, at), d.saying?.()) : [];
      if (!at || said.length === 0) {
        return marketingRefuse("empty", "say something");
      }
      if (waits) {
        return marketingRoadWaits(d.ports.store, save, held.record,
          waits.order, at, said);
      }
      await marketingProfileLinks(d.profile, held.record, safe.words);
      const kept = await spoken(this, client, at, (now) => ({ ...now,
        ready: false, turns: [...now.turns, ...said] }));
      if (!kept.ok) return marketingRefuse("store-failed", kept.message);
      return kept.state.status !== "open"
        ? marketingOk({ state: kept.state, say: "" })
        : advance(kept.state, structuredClone(kept.state), safe.seen);
    },
    /** The client hands over files, with words if it likes: kept,
     * read, and the agent answers once. */
    async upload(ref: string, files: { name: string;
      bytes: Uint8Array }[], words = "",
    field?: MarketingIntakeUpload["field"]) {
      const card = marketingCardRefusal(words);
      if (card) return card;
      const { client } = marketingChatSplit(ref);
      const held = await open(ref);
      const at = await stamp(d.ports);
      if (!held.ok) return held;
      if (!at || files.length === 0) {
        return marketingRefuse("empty", "no file given");
      }
      if (held.record.uploads.length + files.length > UPLOADS_HELD) {
        return marketingRefuse("too-many", `a chat keeps ${UPLOADS_HELD} `
          + "files; nothing was taken");
      }
      // what they said is kept first; the files are listed as they are
      // stored, and read only then
      const safe = marketingScrubbed(words);
      const note = (texts: string[]) => marketingHolding(texts.map((text) =>
        ({ from: "client" as const, text, at })), d.saying?.());
      const first = held.record;
      const add = (change: (now: typeof first) => typeof first) =>
        spoken(this, ref, at, change);
      const said = note(marketingWordParts(safe.words));
      const words1 = await add((now) => ({ ...now, ready: false,
        turns: [...now.turns, ...said] }));
      if (!words1.ok) return marketingRefuse("store-failed",
        words1.message);
      const stored: { u: MarketingIntakeUpload; bytes: Uint8Array }[] = [];
      for (const f of files) {
        const up = await marketingStoreFile(d, f, at, held.record, field);
        if (!up.ok) return up;
        stored.push({ u: up.upload, bytes: f.bytes });
      }
      const sent = marketingPackNotes([`[the client sent: ${stored
        .map((x) => x.u.name).join(", ")}]`]);
      const listed = note(sent);
      const filed = await add((now) => ({ ...now, ready: false,
        turns: [...now.turns, ...listed],
        uploads: [...now.uploads, ...stored.map((x) => x.u)] }));
      if (!filed.ok) return marketingRefuse("store-failed", filed.message);
      d.step?.("reading-files");
      const readings: MarketingReading[] = [];
      for (const x of stored) {
        readings.push(await marketingReadFile(d, filed.state, x.u,
          x.bytes));
      }
      await marketingUnreadRows(d.ports.store, filed.state, readings, at);
      const read = await add((now) =>
        marketingReadingsLaid(now, readings, at));
      if (!read.ok) return marketingRefuse("store-failed", read.message);
      await marketingProfileLinks(d.profile, read.state, safe.words);
      const refused = readings.map((r) => r.refused).find(Boolean);
      if (refused) return marketingRefuse("upload-refused", refused);
      const fault = readings.map((r) => r.fault).find(Boolean);
      if (read.state.status !== "open") {
        return marketingOk({ state: read.state, say: "" });
      }
      // its own copy: the turn edits the one it is given
      return advance(read.state, structuredClone(read.state), safe.seen,
        fault);
    },
    /** The agent tries again after it was refused or gave no answer,
     * while the chat is open; a chat that is over closes its row. */
    async resume(client: string) {
      const held = await open(client);
      if (held.ok) return advance(held.record, held.record);
      const was = await load(client);
      const at = await stamp(d.ports);
      if (was.ok && at) {
        await marketingChatHeard(d.ports.store, was.record.client,
          `intake/${was.record.service}`, was.record.silences, at);
      }
      return held;
    },
    state: (client: string) => load(client),
    /** The client confirms the list: one click on Approve (`click`),
     * or a yes in the set's confirming word or a short synonym ("yes",
     * "ok", "approve", "نعم", "موافق"). The reviewer's yes must stand
     * for this brief and the word is taken on the deliverable list as
     * it now is. `shown` is the print of the list the client's page
     * showed: an answer to an older list confirms nothing, and a caller
     * that shows no list says so. `who` says who said yes and the print
     * of the whole brief they saw. The turn keeps the exact words and
     * the time. */
    async confirm(client: string, typed: string, click = false,
      shown?: MarketingShownList,
      who: { by?: string | undefined; seen?: string | undefined } = {}) {
      const held = await load(client);
      const at = await stamp(d.ports);
      if (!held.ok || !at) return marketingRefuse("no-chat", "no chat");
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
      if (!marketingChatReviewed(st)) problems.push("no recorded yes of "
        + "the reviewer for this brief");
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
      if (!click && !marketingIsConfirmWord(set, typed)) {
        return marketingRefuse("not-a-yes", MARKETING_CONFIRM_HINT);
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
        const read = await marketingRecheck(d, st, at);
        if (read === "silent") {
          return marketingRefuse("not-ready", MARKETING_NOT_YET);
        }
        if (read !== "short") return keep(read, held.record);
        const back = await this.reopen(client, ONE_MORE);
        return back.ok ? marketingRefuse("not-ready", ONE_MORE) : back;
      }
      if (!st.ready && st.turns.at(-1)?.from === "client") {
        return marketingRefuse("not-ready", MARKETING_UNANSWERED);
      }
      if (!st.ready || problems.length > 0 || !marketingVerdictStands(st)) {
        // the client is told by name what is still missing
        const due = problems.filter((p) => p.startsWith("still needed"));
        return marketingRefuse("not-ready", [MARKETING_NOT_YET,
          ...marketingLogoHoldsOf(st), ...due].join(" "));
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
        yes, st.orderForm, agreed)) return marketingRefuse("store-failed",
        "your yes was not kept: say yes again");
      const agreedState: typeof st = { ...st, status: "confirmed",
        confirmedAt: at,
        confirmedLines: marketingLinesAsked(st),
        briefYes: { order: st.order, ...yes },
        deliverables: { ...list, confirmedAt: at,
          confirmedSha256: marketingDeliverablesHash(list.list) },
        turns: [...st.turns, { from: "client", text: said, at }] };
      // their yes is the one thing added to what the verdict read
      return keep({ ...agreedState, review: { ...st.review!,
        print: marketingStandingPrint(agreedState) } }, held.record);
    },
    /** One click on Approve: the same as typing yes. */
    approve(client: string, shown?: MarketingShownList,
      who?: { by?: string; seen?: string }) {
      return this.confirm(client, "", true, shown, who);
    },
    /** The client changes the list after confirming: the chat opens
     * again, the confirmation and the review are cleared, a signed
     * intake file is marked superseded (kept) and the reopening is
     * recorded. The agent reads the list back; the client must type
     * the confirming word again before a new intake is signed. */
    async reopen(client: string, reason: string) {
      const card = marketingCardRefusal(reason);
      if (card) return card;
      const held = await load(client);
      const at = await stamp(d.ports);
      if (!held.ok) return marketingChatUnheld(held);
      const st = held.record;
      if (st.status === "open" || st.confirmedAt === undefined) {
        return marketingRefuse("not-confirmed", "the intake was never "
          + "confirmed: there is nothing to reopen");
      }
      const why = marketingWords(reason);
      if (why === "" || !at) return marketingRefuse("empty", "say why");
      const refused = await notTaken();
      if (refused) return refused;
      const { review: _r, ...open } = marketingReopenedState(st, why, at,
        `[the client reopened the confirmed intake: ${why}]`);
      // the first write takes the confirmation away: a run that dies
      // after it leaves the payment page shut
      const shut = await keep({ ...open, ready: false }, st);
      if (!shut.ok) return shut;
      if (!await marketingYesOnOrder(d.ports.store, st.client, st.order,
        null)) return marketingRefuse("store-failed", "not reopened");
      const now = await load(client);
      if (!now.ok) return marketingChatUnheld(now);
      return advance(now.record, now.record);
    },
    /** Signs the intake of a confirmed chat and keeps it as a file. */
    async handOver(ref: string) {
      const { client } = marketingChatSplit(ref);
      const held = await load(ref);
      const at = await stamp(d.ports);
      if (!held.ok || !at) return marketingRefuse("no-chat", "no chat");
      const s = marketingSignIntake(held.record, at);
      if (!s.ok) return marketingRefuse("not-ready", s.problems.join("; "));
      if (await marketingColleagueOpen(d.ports.store, held.record)) {
        return marketingRefuse("not-ready", MARKETING_COLLEAGUE_OPEN);
      }
      const signed = { ...s.signed,
        uploads: await marketingMarkUploads(d, s.signed, at,
          held.record.reopenings?.some((r) => r.supersededRef)
            ? held.record.uploads : []) };
      const f = await d.ports.files.put(client, { purpose: "evidence",
        extension: "json", bytes: new TextEncoder().encode(
          JSON.stringify(signed, null, 2)) });
      if (!f.ok) return marketingRefuse("store-failed", f.message);
      const w = await save({ ...held.record, status: "handed-over",
        signedRef: f.ref }, held.record);
      return w.ok ? marketingOk({ signed: signed as MarketingSignedIntake,
        ref: f.ref }) : marketingRefuse("store-failed", w.message);
    },
  };
}

/** What the caller's page showed: the list's print, or that it shows
 * none. Left out, the list is asked again. */
export const MARKETING_NO_LIST_SHOWN = { noList: true } as const;
export type MarketingShownList = string | typeof MARKETING_NO_LIST_SHOWN;

const ONE_MORE = "We need one more answer before you approve: please "
  + "look at our last message in the chat.";

const MARKETING_UNANSWERED = "We have not answered your last message "
  + "yet. Press Approve once we have.";

const MARKETING_PAID = "This order is paid: there is nothing more to "
  + "approve.";

const MARKETING_BRIEF_MOVED = "The brief has changed since this page "
  + "was opened. Read it again, then say yes.";


/** The chat service. */
export type MarketingIntakeChat = ReturnType<typeof marketingIntakeChat>;

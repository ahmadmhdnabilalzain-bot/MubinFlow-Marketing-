/** Files one chat's record holds (the contract's ceiling). */
const UPLOADS_HELD = 40;

// The intake chat (LEDGER 4lm, 4lq, 4ls): a web agency's discovery
// meeting held by the client-onboarding agent. The agent decides every
// question and writes the draft brief in its own headings. The code
// holds only the gates: the floor facts, the survey of the client's
// own site for an upgrade, a second agent's recorded yes on the brief
// as it now stands (its gaps go back to the first agent, which asks in
// its own words), and the client's confirmation before the signing.
import { MARKETING_NO_LIST_SHOWN, marketingConfirm,
  type MarketingShownList } from "./intake-confirm";
import { marketingAfterYes } from "./intake-after";
import {
  marketingReadingsLaid, marketingUnreadRows, type MarketingReading,
} from "./intake-unread";
import { marketingHolding } from "./chat-once";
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
import { marketingChatCore } from "./intake-chat-core";
import { marketingChatScenario } from "./intake-chat-fields";
import {
  marketingPackNotes, marketingWordParts, marketingWordTurns,
} from "./chat-words";
import { marketingPrefillAtStart } from "./intake-chat-prefill";
import { MARKETING_NOT_YET } from "./intake-chat-sets";
import { marketingMarkUploads } from "./consent-mark";
import {
  MARKETING_COLLEAGUE_OPEN, marketingColleagueOpen,
} from "./intake-chat-colleague";
import { marketingSignIntake } from "./intake-chat-sign";
import { marketingColoursOwed } from "./intake-logo-colours";
import { marketingMustRuled } from "./must-rulings";
import { marketingRoadLeft, marketingRoadWaits }
  from "./intake-road-again";
import { MARKETING_NOT_RELEASED } from "./intake-release";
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
  const core = marketingChatCore(d);
  const { load, save, keep, advance, surveyed, open } = core;
  const after = marketingAfterYes(d, { load, save, keep });
  const { takes, spoken, told } = after;
  /** The seat's turn on kept words. Where its write lost to another
   * act, it runs once more where they are still unanswered; the words
   * stay kept either way. */
  const answered = async (ref: string, state: MarketingIntakeChatState,
    seen?: boolean, fault?: unknown, wrote = Infinity) => {
    // another tab's turn came after what was just written and answered
    // it: never a second reply
    if (state.turns.length > wrote && state.turns.at(-1)?.from === "agent") {
      return marketingOk({ state, say: "" });
    }
    const one = await advance(state, structuredClone(state), seen, fault);
    if (one.ok || one.code !== "changed") return one;
    const now = await load(ref);
    if (!now.ok) return one;
    // the act that won may have answered: never a second reply
    const two = now.record.status === "open"
      && now.record.turns.at(-1)?.from === "client"
      ? await advance(now.record, structuredClone(now.record), seen) : null;
    return two && (two.ok || two.code !== "changed") ? two
      : marketingOk({ state: now.record, say: "" });
  };
  /** The client says something; the agent answers. */
  const reply = async (client: string, words: string) => {
    const card = marketingCardRefusal(words);
    if (card) return card;
    const had = await load(client);
    const road = had.ok ? had.record.safeRoad : undefined;
    // a new order waits on the hand-over: the words are kept with it
    const waits = road?.again && !road.passed ? road.again : undefined;
    const held = waits && had.ok ? had : await takes(client);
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
    let wrote = 0;
    const kept = await spoken(client, at, (now) => {
      const turns = [...now.turns, ...said];
      wrote = turns.length;
      return { ...now, ready: false, turns };
    });
    if (!kept.ok) return marketingRefuse("store-failed", kept.message);
    return kept.state.status !== "open"
      ? told(client, at, safe.words)
      : answered(client, kept.state, safe.seen, undefined, wrote);
  };
  const confirm = marketingConfirm(d, { core, after, words: reply });

  const chat = {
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
    reply,
    /** The client hands over files, with words if it likes: kept,
     * read, and the agent answers once. */
    async upload(ref: string, files: { name: string;
      bytes: Uint8Array }[], words = "",
    field?: MarketingIntakeUpload["field"]) {
      const card = marketingCardRefusal(words);
      if (card) return card;
      const { client } = marketingChatSplit(ref);
      const held = await takes(ref);
      const at = await stamp(d.ports);
      if (!held.ok) return held;
      if (!at || files.length === 0) {
        return marketingRefuse("empty", "no file given");
      }
      if (held.record.uploads.length + files.length > UPLOADS_HELD) {
        const full = `A chat holds ${UPLOADS_HELD} files, so none of `
          + "these were added.";
        if (!words.trim()) return marketingRefuse("too-many", full);
        const said = await reply(client, words);
        return said.ok ? marketingRefuse("too-many",
          `We kept your message. ${full}`) : said;
      }
      // what they said is kept first; the files are listed as they are
      // stored, and read only then
      const safe = marketingScrubbed(words);
      const note = (texts: string[]) => marketingHolding(texts.map((text) =>
        ({ from: "client" as const, text, at })), d.saying?.());
      const first = held.record;
      const add = (change: (now: typeof first) => typeof first) =>
        spoken(ref, at, change);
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
      const listed = note(sent).map((t) => ({ ...t,
        event: true as const }));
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
      let wrote = 0;
      const read = await add((now) => {
        const laid = marketingReadingsLaid(now, readings, at);
        wrote = laid.turns.length;
        return laid;
      });
      if (!read.ok) return marketingRefuse("store-failed", read.message);
      await marketingProfileLinks(d.profile, read.state, safe.words);
      const refused = readings.map((r) => r.refused).find(Boolean);
      if (refused) return marketingRefuse("upload-refused", refused);
      const fault = readings.map((r) => r.fault).find(Boolean);
      if (read.state.status !== "open") {
        return told(ref, at, safe.words);
      }
      // its own copy: the turn edits the one it is given
      return answered(ref, read.state, safe.seen, fault, wrote);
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
    confirm,
    /** One click on Approve: the same as typing yes. */
    approve(client: string, shown?: MarketingShownList,
      who?: { by?: string; seen?: string }) {
      return confirm(client, "", true, shown, who);
    },
    /** The client changes the list after confirming: the chat opens
     * again, the confirmation and the review are cleared, a signed
     * intake file is marked superseded (kept) and the reopening is
     * recorded. The agent reads the list back; the client must type
     * the confirming word again before a new intake is signed. */
    async reopen(client: string, reason: string) {
      const now = await after.shut(client, reason);
      return now.ok ? advance(now.record, now.record) : now;
    },
    /** Signs the intake of a confirmed chat and keeps it as a file. */
    async handOver(ref: string) {
      const { client } = marketingChatSplit(ref);
      const held = await load(ref);
      const at = await stamp(d.ports);
      if (!held.ok || !at) return marketingRefuse("no-chat", "no chat");
      // colours our team gave since are on the record signed
      const record = await marketingMustRuled(d.ports.store, held.record);
      const s = marketingColoursOwed(record) ? { ok: false as const }
        : marketingSignIntake(record, at);
      // our own reasons are not the client's to read
      if (!s.ok) return marketingRefuse("not-ready", MARKETING_NOT_YET);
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
      const w = await save({ ...record, status: "handed-over",
        signedRef: f.ref }, held.record);
      return w.ok ? marketingOk({ signed: signed as MarketingSignedIntake,
        ref: f.ref }) : marketingRefuse("store-failed", w.message);
    },
  };
  return chat;
}

export { MARKETING_NO_LIST_SHOWN, type MarketingShownList };

/** The chat service. */
export type MarketingIntakeChat = ReturnType<typeof marketingIntakeChat>;

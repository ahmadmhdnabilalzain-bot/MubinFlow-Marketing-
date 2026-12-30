/** Files one chat's record holds (the contract's ceiling). */
const UPLOADS_HELD = 40;

// The intake chat (LEDGER 4lm, 4lq, 4ls): a web agency's discovery
// meeting held by the client-onboarding agent. The agent decides every
// question and writes the draft brief in its own headings. The code
// holds only the gates: the floor facts, the survey of the client's
// own site for an upgrade, a second agent's recorded yes on the brief
// as it now stands (its gaps go back to the first agent, which asks in
// its own words), and the client's confirmation before the signing.
import { marketingHolding } from "./chat-once";
import { marketingLogoHoldsOf } from "./intake-logo";
import { marketingCardRefusal } from "./card-words";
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
<<<<<<< HEAD
import { marketingMarkUploads } from "./consent-mark";
||||||| merged common ancestors
=======
import { marketingFormFiled } from "./intake-chat-order-form";
import { marketingBriefHash } from "./intake-chat-brief";
import { marketingSiteKept } from "./intake-chat-study";
>>>>>>> origin/claude/w-fourth-join
import { marketingSocialOpen } from "./intake-chat-social";
import { marketingSignIntake } from "./intake-chat-sign";
import { marketingReopenedState } from "./intake-chat-reopened";
import {
  marketingUnconfirmed, marketingYesOnOrder,
} from "./intake-chat-yes";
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
        return advance({ ...marketingUnconfirmed(held.record),
          order: i.order, turns: [...held.record.turns, { from: "client",
            at, text: "[the client ordered this service again]" }] },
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
      const held = await open(client);
      const at = await stamp(d.ports);
      if (!held.ok) return held;
      const safe = marketingScrubbed(words);
      const said = at ? marketingHolding(marketingWordTurns(
        "client" as const, safe.words, at), d.saying?.()) : [];
      if (said.length === 0) {
        return marketingRefuse("empty", "say something");
      }
      await marketingProfileLinks(d.profile, held.record, safe.words);
      return advance({ ...held.record,
        turns: [...held.record.turns, ...said] }, held.record, safe.seen);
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
      const ups: MarketingIntakeUpload[] = [];
      d.step?.("reading-files");
      for (const f of files) {
        const up = await keepFile(d, client, f, at, held.record,
          field);
        if (!up.ok) return up;
        ups.push(up.upload);
      }
      const notes = ups.map((u) => `[the client uploaded ${u.name}: ${
        u.read ? u.summary : unreadNote(u.name)}]`);
      const safe = marketingScrubbed(words);
      const texts = [...marketingWordParts(safe.words),
        ...marketingPackNotes(notes)];
      const st = held.record;
      await marketingProfileLinks(d.profile, st, safe.words);
      return advance({ ...st, uploads: [...st.uploads, ...ups],
        turns: [...st.turns, ...marketingHolding(texts.map((text) =>
          ({ from: "client" as const, text, at })), d.saying?.())] }, st,
      safe.seen);
    },
    /** The agent tries again after it was refused. */
    async resume(client: string) {
      const held = await load(client);
      if (!held.ok) return marketingChatUnheld(held);
      return advance(held.record, held.record);
    },
    state: (client: string) => load(client),
    /** The client confirms the list: one click on Approve (`click`),
     * or a yes in the set's confirming word or a short synonym ("yes",
     * "ok", "approve", "نعم", "موافق"). The reviewer's yes must stand
     * for this brief and the word is taken on the deliverable list as
<<<<<<< HEAD
     * it now is. `shown` is the print of the list the client's page
     * showed: an answer to an older list confirms nothing, and a caller
     * that shows no list says so. The turn
     * keeps the exact words and the time. */
    async confirm(client: string, typed: string, click = false,
      shown?: MarketingShownList) {
||||||| merged common ancestors
     * it now is. The turn keeps the exact words and the time. */
    async confirm(client: string, typed: string, click = false) {
=======
     * it now is. The turn keeps the exact words and the time. */
    async confirm(client: string, typed: string, click = false,
      who: { by?: string | undefined; seen?: string | undefined } = {}) {
>>>>>>> origin/claude/w-fourth-join
      const held = await load(client);
      const at = await stamp(d.ports);
      if (!held.ok || !at) return marketingRefuse("no-chat", "no chat");
      const st = held.record;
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
      if (st.status !== "open" || st.deliverables === undefined) {
        return marketingRefuse("not-ready", MARKETING_NOT_YET);
      }
      if (shown !== MARKETING_NO_LIST_SHOWN
        && shown !== st.deliverables.sha256) {
        return marketingRefuse("list-changed", MARKETING_LIST_CHANGED);
      }
      if (!click && !marketingIsConfirmWord(set, typed)) {
        return marketingRefuse("not-a-yes", MARKETING_CONFIRM_HINT);
      }
      if (!st.ready || problems.length > 0) {
        // the client is told by name what is still missing
        const owed = problems.filter((p) => p.startsWith("still needed"));
        return marketingRefuse("not-ready", [MARKETING_NOT_YET,
          ...marketingLogoHoldsOf(st), ...owed].join(" "));
      }
      // a page left open shows an older brief: its yes is not for this
      const hash = marketingBriefHash(st);
      if (who.seen && who.seen !== hash) {
        return marketingRefuse("not-ready", MARKETING_BRIEF_MOVED);
      }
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
      return keep({ ...st, status: "confirmed", confirmedAt: at,
        briefYes: { order: st.order, ...yes },
        deliverables: { ...list, confirmedAt: at,
          confirmedSha256: marketingDeliverablesHash(list.list) },
        turns: [...st.turns, { from: "client", text: said, at }] }, st);
    },
    /** One click on Approve: the same as typing yes. */
<<<<<<< HEAD
    approve(client: string, shown?: MarketingShownList) {
      return this.confirm(client, "", true, shown);
||||||| merged common ancestors
    approve(client: string) { return this.confirm(client, "", true); },
=======
    approve(client: string, who?: { by?: string; seen?: string }) {
      return this.confirm(client, "", true, who);
>>>>>>> origin/claude/w-fourth-join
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
<<<<<<< HEAD
      const refused = await notTaken();
      if (refused) return refused;
      const { confirmedAt: _c, review: _r, signedRef: _s, ...rest } = st;
      const list = st.deliverables;
      return advance({ ...rest, status: "open", ready: false,
        ...(list ? { deliverables: { list: list.list,
          sha256: list.sha256 } } : {}),
        reopenings: [...(st.reopenings ?? []), { at, reason: why,
          ...(st.signedRef ? { supersededRef: st.signedRef } : {}) }],
        turns: [...st.turns, { from: "client" as const, at,
          text: `[the client reopened the confirmed intake: ${why}]` }] }, st);
||||||| merged common ancestors
      const { confirmedAt: _c, review: _r, signedRef: _s, ...rest } = st;
      const list = st.deliverables;
      return advance({ ...rest, status: "open", ready: false,
        ...(list ? { deliverables: { list: list.list,
          sha256: list.sha256 } } : {}),
        reopenings: [...(st.reopenings ?? []), { at, reason: why,
          ...(st.signedRef ? { supersededRef: st.signedRef } : {}) }],
        turns: [...st.turns, { from: "client" as const, at,
          text: `[the client reopened the confirmed intake: ${why}]` }] }, st);
=======
      const { review: _r, ...open } = marketingReopenedState(st, why, at,
        `[the client reopened the confirmed intake: ${why}]`);
      if (!await marketingYesOnOrder(d.ports.store, st.client, st.order,
        null)) return marketingRefuse("store-failed", "not reopened");
      return advance({ ...open, ready: false }, st);
>>>>>>> origin/claude/w-fourth-join
    },
    /** Signs the intake of a confirmed chat and keeps it as a file. */
    async handOver(ref: string) {
      const { client } = marketingChatSplit(ref);
      const held = await load(ref);
      const at = await stamp(d.ports);
      if (!held.ok || !at) return marketingRefuse("no-chat", "no chat");
      const s = marketingSignIntake(held.record, at);
      if (!s.ok) return marketingRefuse("not-ready", s.problems.join("; "));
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

<<<<<<< HEAD
/** What the caller's page showed: the list's print, or that it shows
 * none. Left out, the list is asked again. */
export const MARKETING_NO_LIST_SHOWN = { noList: true } as const;
export type MarketingShownList = string | typeof MARKETING_NO_LIST_SHOWN;
||||||| merged common ancestors
=======
const MARKETING_BRIEF_MOVED = "The brief has changed since this page "
  + "was opened. Read it again, then say yes.";
>>>>>>> origin/claude/w-fourth-join

/** A film is far larger than a logo (4wj): it is kept as one. */
const FILM = /^(mp4|mov|m4v|webm)$/;

const unreadNote = (name: string) =>
  FILM.test(name.split(".").pop()!.toLowerCase())
    ? "a film; you see none of its frames: ask for screenshots"
    : "it could not be read";

async function keepFile(d: MarketingIntakeChatDeps, client: string,
  f: { name: string; bytes: Uint8Array }, at: string,
  st: MarketingIntakeChatState, field?: MarketingIntakeUpload["field"]) {
  const name = marketingChatClean(f.name) || "file";
  const ext = (/\.([a-z0-9]{1,8})$/i.exec(name)?.[1] ?? "").toLowerCase();
  const r = d.reader ? await d.reader({ client, bytes: f.bytes,
    extension: ext,
    purpose: "other" }).catch(() => null) : null;
  if (r?.ok && marketingScrubbed(r.text).seen) {
    return marketingRefuse("upload-refused", `${name} holds a password or `
      + "secret, so it was not kept. Take it out and send it again.");
  }
  const put = await d.ports.files.put(client, {
    purpose: FILM.test(ext) ? "media" : "other", bytes: f.bytes,
    ...(ext ? { extension: ext } : {}) });
  if (!put.ok) return marketingRefuse("upload-refused", put.message);
  const look = d.looker && PICTURE.test(ext)
    ? await d.looker({ bytes: f.bytes, extension: ext, name,
      needs: st.needs ?? [] }).catch(() => null) : null;
  // the whole document becomes a fact sheet in the profile (4zq); a
  // rival's logo is not a fact about the client
  if (!field) {
    await d.profile?.file?.(client, { name, bytes: f.bytes, ref: put.ref,
      text: r?.ok ? r.text : "", order: st.order, service: st.service,
      product: st.product });
  }
  const saw = look ? `${look.shows}${look.own ? "" : "; NOT the client's"}${
    look.sharp ? "" : "; NOT sharp or large enough"}${look.privateData
    ? "; SHOWS PRIVATE DATA" : ""}` : "";
  const upload: MarketingIntakeUpload = { name, ref: put.ref,
    read: r?.ok === true || look !== null, at,
    summary: r?.ok ? summaryOf(r.text) : summaryOf(saw),
    ...(field ? { field } : {}), ...(look ? { look } : {}) };
  return marketingOk({ upload });
}

const PICTURE = /^(png|jpe?g|webp)$/;

const SUMMARY_HELD = 1000;
const IN_FILE = " [the rest is in the file]";

/** The start of a read file, saying so where there is more. The file
 * itself is kept whole. */
function summaryOf(text: string): string {
  const [first = "", ...rest] = marketingWordParts(text,
    SUMMARY_HELD - IN_FILE.length);
  return rest.length === 0 ? first : `${first}${IN_FILE}`;
}

/** The chat service. */
export type MarketingIntakeChat = ReturnType<typeof marketingIntakeChat>;

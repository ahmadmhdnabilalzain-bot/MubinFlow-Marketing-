// The core of the intake chat: the store of its record and the loop
// that runs the agent until a turn passes the gates (the facts of the
// files, the owner terms, the brief's own checks, the survey of the
// client's site, the social topics and the reviewer's yes), then keeps
// the turn. Split out of `intake-chat.ts` with no change.
import { marketingPictureNames } from "./consent-pictures";
import { marketingPicturesMissed, marketingReadSaid }
  from "./consent-said";
import {
  marketingIntakeAsked, marketingIntakeRuled, marketingIntakeJudged,
} from "./talks-n";
import {
  marketingChatKey, marketingChatSplit, type MarketingIntakeChatState,
  type MarketingIntakeReview, adsMediaNote, adsNeedsNote,
} from "@payroll/contract";
import { marketingOk, marketingRefuse } from "../ports";
import { marketingAnswerLost } from "./intake-lines";
import { marketingChatApply } from "./intake-chat-apply";
import { marketingLogoUnsaid } from "./intake-logo";
import {
  marketingPrefillFromProfile, marketingProfileKeep,
  marketingProfileRemember,
  marketingProfileShown, marketingWithoutRemoved,
} from "./intake-chat-profile";
import {
  marketingDistinctFiles, marketingFactsText, marketingTurnFiles,
  marketingUploadFaults, type MarketingTurnFile,
} from "./intake-chat-facts";
import {
  marketingChatClean, marketingChatProblems, marketingChatScenario,
} from "./intake-chat-fields";
import {
  marketingNeedsResearch, marketingResearched, marketingVagueNew,
  marketingVagueNotice,
} from "./intake-chat-positioning";
import { marketingPrefillFromStudy } from "./intake-chat-prefill";
import {
  marketingSocialCheck, type MarketingSocialAnswers,
} from "./intake-chat-social";
import { marketingTestimonialsSaid } from "./testimonial-form";
import { marketingWordTurns } from "./chat-words";
import { marketingEarlierTalks } from "./intake-chat-history";
import { marketingStudyOf } from "./intake-chat-study";
import { marketingChatBrowser, marketingClaimFault }
  from "./intake-chat-web";
import {
  asError, inputOf, reviewInput, sourcesOf, stamp, termsOf, theirsOf,
} from "./intake-chat-turn";
import { marketingConsentSettle } from "./consent-record";
import { marketingOrderPicturesRows } from "./consent-order";
import { marketingClaimsChecked } from "./intake-material-door";
import { marketingAsked, marketingAskRefusal }
  from "./intake-chat-asked";
import {
  MARKETING_SECRET_SAID, marketingLastBlanked, marketingScrubbed,
} from "./intake-scrub";
import type {
  MarketingIntakeAgentInput, MarketingIntakeChatDeps,
} from "./intake-chat-types";
import { marketingKeepRecord } from "./survey-keep";
import { marketingTheirs } from "./consent-unread";
import {
  MARKETING_SAFE_ROAD, marketingSafeRoad, marketingSafeRoadRow,
  marketingWatchInput,
  type MarketingWatchVerdict,
} from "./intake-chat-watch";
import { marketingHeldLine } from "./intake-held-line";
import { marketingStoredOnce } from "./chat-once";
import {
  marketingChatHeard, marketingChatSilent, marketingNoTry,
} from "./chat-silence";
import { marketingWaitingRead } from "./intake-chat-file";
import { marketingWatched } from "./intake-watch-talk";

type State = MarketingIntakeChatState;
type Turn = Awaited<ReturnType<MarketingIntakeChatDeps["agent"]>>;
/** What one try of the loop holds, and what the gates say to do next:
 * try again, give up the loop, refuse for the facts, or go on. */
type Run = { was: State; cur: State; notice: string | undefined;
  sa: MarketingSocialAnswers | undefined; wrong: number; bad: string[];
  /** Replies the watch has refused in this turn of the client. */
  /** What the client typed into the order's forms. */
  form: string[];
  refused: number;
  /** The consent field was asked for once more. */
  consentAsked?: boolean;
  /** A seat gave no answer: the turn is no try (chat-silence.ts). */
  fault?: unknown;
  /** The watch, already reading beside the final review. */
  reading?: Promise<MarketingWatchVerdict | Error> | undefined };
type Go = "again" | "stop" | "refuse" | "on";

/** What the agent last said: every part of a long reply. */
function lastSaid(st: State): string {
  const last = st.turns.at(-1);
  if (last?.from !== "agent") return "";
  const parts: string[] = [];
  for (let i = st.turns.length - 1; i >= 0; i -= 1) {
    const t = st.turns[i]!;
    if (t.from !== "agent" || t.at !== last.at) break;
    parts.unshift(t.text);
  }
  return parts.join(" ");
}

/** No chat is open only where there is none. One that could not be read
 * is ours to try again: the client is never told it is not there. */
export const marketingChatUnheld = (r: { code: string }) =>
  r.code === "not-found"
    ? marketingRefuse("no-chat", "no chat is open")
    : marketingRefuse("store-failed", "the chat could not be read");

export function marketingChatCore(d: MarketingIntakeChatDeps) {
  /** `ref` is a client, or `client/service` for a service's own chat. */
  const load = (ref: string) => {
    const r = marketingChatSplit(ref);
    return d.ports.store.get(r.client, "intake-chat",
      marketingChatKey(r.client, r.service));
  };
  /** Writes the record only over the one this call read (`base`;
   * null: there was none), so a slow call never undoes a newer one. */
  const save = async (st: State, base: State | null) => {
    // an answer going missing closes the payment page first
    const why = base && marketingAnswerLost(base, st)
      ? await d.beforeChange?.() : undefined;
    if (why) return marketingRefuse("payment-page-open", why);
    const kept = await d.ports.store.transaction(st.client, async (tx) => {
      const key = marketingChatKey(st.client, st.service);
      const now = await tx.get(st.client, "intake-chat", key);
      const same = now.ok
        ? JSON.stringify(now.record) === JSON.stringify(base)
        : base === null;
      return same ? marketingKeepRecord(tx, st.client, "intake-chat",
        marketingStoredOnce(st, base), key)
        : marketingRefuse("changed", "the chat moved on meanwhile; "
          + "read it again and say it once more");
    });
    // what the client just wrote counts at once, a no above all
    if (kept.ok) {
      await marketingConsentSettle(d.ports.store, st.client);
      await marketingOrderPicturesRows(d.ports.store, st.client);
    }
    return kept;
  };
  const failed = (w: { code: string; message: string }) => marketingRefuse(
    w.code === "changed" || w.code === "payment-page-open" ? w.code
      : "store-failed", w.message);
  async function keep(st: State, base: State | null) {
    const w = await save(st, base);
    return w.ok ? marketingOk({ state: st, say: lastSaid(st) }) : failed(w);
  }

  /** The reviewer's yes or no on the brief now, kept on the state. */
  async function review(st: State, at: string, words?: string) {
    d.step?.("checking-brief");
    const talk = { client: st.client, order: st.order, at };
    const work = reviewInput(
      await marketingWithoutRemoved(d.profile, st));
    const asked = await marketingIntakeAsked(d.ports.store,
      { ...talk, words, work });
    if (asked.unread) return { error: asked.unread };
    const { open, silent } = asked;
    if (silent) return { silent: true as const };
    const input = { ...work, ...(open.length ? { open } : {}) };
    const ask = () => d.reviewer(input).catch(asError);
    let v = await ask();
    // a verdict on open points carries the reviewer's own words, and a
    // refusal says what is missing: asked once more, then it stops
    const mute = () => !(v instanceof Error) && !v.words?.trim()
      && (open.length > 0 || (!v.enough && !v.gaps.join("").trim()));
    if (mute()) {
      v = await ask();
      if (mute()) return { error: "the reviewer gave no words" };
    }
    if (v instanceof Error) return { error: v.message, fault: v };
    // the reviewer's verdict moves its talk with the onboarding agent
    const j = await marketingIntakeJudged(d.ports.store, { ...talk,
      enough: v.enough, gaps: v.gaps, words: v.words, made: words, work },
    d.ruler)
      .catch(asError);
    if (j instanceof Error) return { error: j.message, fault: j };
    const r: MarketingIntakeReview = { enough: j.enough,
      gaps: v.gaps.map((g) => marketingChatClean(g)).filter(Boolean),
      later: (v.later ?? []).map((g) => marketingChatClean(g))
        .filter(Boolean),
      by: "account-manager",
      briefVersion: st.briefVersion,
      scenario: marketingChatScenario(st) ?? "new", at };
    return { state: { ...st, review: r, ready: r.enough },
      held: j.held };
  }

  /** The social answers kept so far; undefined for other services. */
  const socialOf = async (st: State) =>
    st.service === "organic-social" && d.social
      ? (await d.social.read(st.client, st.order)) ?? {} : undefined;

  /** The survey of the client's site, and what it tells us. */
  async function surveyed(st: State, site: string, at: string) {
    d.step?.("reading-site");
    const study = await marketingStudyOf(d.ports, st.client, site,
      d.survey);
    return { ...st, study, ...marketingPrefillFromStudy(st, study, at) };
  }

  /** Twice wrong about the files: held with the facts, a coded
   * refusal; what the agent said is never kept or shown. */
  async function refuseFacts(cur: State, bad: string[],
    base: State | null) {
    const held = { ...cur, ready: false, notice: bad.join("; ")
 };
    const w = await save(held, base);
    return w.ok ? marketingRefuse("reply-out-of-step", "the reply does not "
      + "match the files of the record") : failed(w);
  }

  /** The reply against the files' facts, then against the owner terms. */
  function faults(r: Run, t: Turn, files: MarketingTurnFile[]): Go {
    const bad = marketingUploadFaults(t.say, files, r.cur.uploads.length,
      undefined, marketingDistinctFiles(r.cur.uploads).length);
    if (bad.length > 0) {
      if (++r.wrong > 1) { r.bad = bad; return "refuse"; }
      r.notice = `${bad.join("; ")}. The facts: ${
        marketingFactsText(files)}`;
      return "again";
    }
    const owed = termsOf(t, theirsOf(r.cur, r.form),
      r.cur.service);
    if (!owed) return "on";
    r.notice = `owner terms refused this reply; say it again without `
      + `what they refuse: ${owed}`;
    return "again";
  }

  /** The turn applied to the record, the social topics, the survey. */
  async function taken(r: Run, t: Turn, at: string):
    Promise<Go | "review"> {
    // what the client's message said counts before anything is claimed
    // every picture of theirs must be spoken for: asked once more
    const missed = r.consentAsked ? [] : await marketingPicturesMissed(
      d.ports, r.cur.client, t.consent);
    const said = r.cur.turns.filter((x) => x.from === "client").at(-1);
    // a long message is several turns: all of them are what was said
    const whole = r.cur.turns.filter((x) => x.at === said?.at
      && marketingTheirs(x)).map((x) => x.text).join("\n");
    if (said && missed.length) {
      r.consentAsked = true;
      r.notice = `give \`consent\` for every picture of theirs, each `
        + `yes, no, unclear or not_mentioned. Left out: ${
          missed.join(", ")}`;
      return "again";
    }
    if (said) {
      await marketingReadSaid({ ...d.ports, second: d.second },
        { client: r.cur.client, chat: `intake-chat/${r.cur.service}`,
          at: said.at, words: whole || said.text, first: t.consent,
          question: r.cur.turns.filter((x) => x.from === "agent").at(-1)
            ?.text });
    }
    const spent = await marketingAskRefusal(d, r.cur, t.asks, at);
    if (spent) { r.notice = spent; return "again"; }
    const a = marketingChatApply(r.cur, t, at,
      await marketingClaimsChecked(d, r.cur, t.materials ?? [], at));
    if (!a.ok) { r.notice = a.problems.join("; ");
      return "again"; }
    const so = r.sa ? marketingSocialCheck(r.sa, t, a.wantsReview) : null;
    if (so && !so.ok) { r.notice = so.notice; return "again"; }
    const vague = marketingVagueNew(r.cur, t.floor);
    r.cur = a.state; r.notice = undefined;
    if (so?.ok) r.sa = so.answers;
    if (a.site) r.cur = await surveyed(r.cur, a.site, at);
    if (d.research && marketingNeedsResearch(r.cur)) {
      d.step?.("researching");
      r.cur = await marketingResearched(d.research, r.cur, at);
    }
    if (vague.length > 0) return followUp(r, vague);
    if (a.site) return "again";
    return a.wantsReview ? "review" : "on";
  }

  /** A vague answer is followed up once, never a second time. */
  function followUp(r: Run, fields: string[]): Go {
    r.cur = { ...r.cur, followedUp:
      [...(r.cur.followedUp ?? []), ...fields] };
    r.notice = marketingVagueNotice(fields);
    return "again";
  }

  /** The brief's own checks, then the reviewer's yes. */
  async function checked(r: Run, t: Turn, at: string): Promise<Go> {
    const g = marketingChatProblems(r.cur, true);
    if (g.length > 0) { r.notice = `not ready: ${g.join("; ")}`;
      return "again"; }
    const v = await review(r.cur, at, t.words);
    const ruled = () => marketingIntakeRuled(d.ports.store, r.cur.client,
      r.cur.order);
    if ("silent" in v) {
      r.notice = "the reviewer's points are still open: give `words`: all "
        + `you changed for them.${await ruled()}`;
      return "again";
    }
    if ("error" in v) { r.notice = `the reviewer failed: ${v.error}`;
      if (marketingNoTry(v.fault)) r.fault = v.fault;
      return "stop"; }
    r.cur = v.state;
    if (!r.cur.ready) { r.notice = `the reviewer says not enough: ${
      r.cur.review!.gaps.join("; ") || v.held}.${await ruled()}`;
      return "again"; }
    return "on";
  }

  /** The turn passed every gate: kept, with the social answers. */
  async function close(r: Run, t: Turn, at: string,
    before: MarketingSocialAnswers | undefined, base: State | null,
    secret: boolean) {
    // what was recorded of a testimonial is read back, and what was not
    const told = r.cur.floor["testimonials"]?.value;
    const fresh = told !== undefined
      && told !== r.was.floor["testimonials"]?.value;
    const back = fresh ? marketingTestimonialsSaid(told) : "";
    // a secret is never kept, whether a pattern or the agent saw it
    const kept = t.secretSeen ? marketingLastBlanked(r.cur.turns)
      : r.cur.turns;
    const say = r.cur.ready
      ? marketingLogoUnsaid(t.say, r.cur.deliverables) : t.say;
    const told2 = secret || t.secretSeen
      ? `${MARKETING_SECRET_SAID} ${say}` : say;
    const answers = d.answers?.();
    const said = [...marketingWordTurns("agent" as const, told2, at),
      ...marketingWordTurns("agent" as const, back, at)]
      .map((x) => (answers?.length ? { ...x, answers } : x));
    const next = { ...r.cur, turns: [...kept, ...said] };
    delete (next as { notice?: string }).notice;
    delete (next as { silences?: number }).silences;
    if (r.sa && r.sa !== before) {
      const w = await d.social!.write(r.cur.client, r.cur.order, r.sa);
      if (!w.ok) return marketingRefuse("store-failed", w.message);
    }
    const product = await marketingProfileKeep(d.profile, next, r.was);
    await marketingProfileRemember(d.profile, next,
      t.remember?.map((x) => marketingScrubbed(x).words));
    const kept2 = await keep(product ? { ...next, product } : next, base);
    if (kept2.ok) {
      await heard(r, at);
      await marketingAsked(d, next, t.asks, told2, at);
    }
    return kept2;
  }

  const heard = (r: Run, at: string) => marketingChatHeard(d.ports.store,
    r.cur.client, `intake/${r.cur.service}`, r.was.silences, at);

  const ask = (r: Run, t: Turn, st: State) => d.watch!.read(
    marketingWatchInput(st, t.say, r.refused > 0, sourcesOf(st, r.form)))
    .catch(asError);

  /** The watch's reading of a reply that passed every other gate. */
  async function watched(r: Run, t: Turn, at: string):
    Promise<Go | "safe"> {
    if (!d.watch) return "on";
    // read beside the review, on the guess that it says yes
    const v = await (r.reading && r.cur.ready ? r.reading
      : ask(r, t, r.cur));
    if (v instanceof Error && marketingNoTry(v)) r.fault = v;
    return marketingWatched(d.ports.store, r, v, t.say, at);
  }

  /** The honest line instead of the reply; kept and told. */
  async function safely(r: Run, at: string, base: State | null) {
    const why = r.notice ?? "";
    const st = await marketingSafeRoad(d.watch!, r.cur,
      why.replace(/^your reply was not sent: |\. Answer again\.$/g, ""), at);
    // the line says a person has it: true only once the row is filed
    if (!await marketingSafeRoadRow(d.ports.store, st)) {
      return marketingRefuse("store-failed",
        "no one could be told of this chat; the message is tried again");
    }
    const { silences: _s, ...told } = st;
    const kept = await keep(told, base);
    if (kept.ok) await heard(r, at);
    return kept;
  }

  /** The honest line under the client's last words, where none is. */
  const heldTurns = (st: State, at: string | null) => {
    const last = st.turns.at(-1);
    return at && last?.from === "client" ? marketingWordTurns(
      "agent" as const, marketingHeldLine(last.text), at) : [];
  };

  /** A seat gave no answer: the words and files stay, no try is counted
   * and the agent is told nothing of it (chat-silence.ts). */
  async function quiet(r: Run, base: State | null) {
    const at = await stamp(d.ports);
    if (!at) return marketingRefuse("no-clock", "no clock");
    const s = await marketingChatSilent(d.ports.store, r.cur.client,
      `intake/${r.cur.service}`, r.was.silences, r.fault, at);
    // one held line a silent spell: the client has been told
    const held: State = { ...r.cur, ready: false, silences: s.silences,
      turns: r.was.silences ? r.cur.turns
        : [...r.cur.turns, ...heldTurns(r.cur, at)] };
    const w = await save(held, base);
    return w.ok ? s.refusal : failed(w);
  }

  /** No turn passed: the record is held, not ready, with the notice. */
  async function hold(r: Run, base: State | null) {
    const at = await stamp(d.ports);
    const line = heldTurns(r.cur, at);
    const held = { ...r.cur, ready: false, notice: (r.notice
      ?? "the agent gave no turn"),
    turns: [...r.cur.turns, ...line] };
    const w = await save(held, base);
    return w.ok ? marketingRefuse("agent-refused", held.notice) : failed(w);
  }

  /** The client's words and files go on file before anything reads
   * them, so a run that dies leaves them there. */
  async function onFile(st: State, base: State) {
    if (st.turns.length <= base.turns.length) return { base };
    const w = await save({ ...base, turns: st.turns,
      uploads: st.uploads }, base);
    if (!w.ok) return { refused: failed(w) };
    const now = await d.ports.store.get(st.client, "intake-chat",
      marketingChatKey(st.client, st.service));
    return { base: now.ok ? now.record : base };
  }

  /** Files still waiting are read first; `fault`: just asked, silent. */
  async function read(r: Run, fault: unknown) {
    const at = await stamp(d.ports);
    if (fault || !at || !r.cur.uploads.some((u) => u.waiting)) {
      r.fault = fault;
      return;
    }
    const got = await marketingWaitingRead(d, r.cur, at);
    r.cur = got.state;
    if (got.fault) r.fault = got.fault;
  }

  /** Runs the agent until a turn passes the gates, then keeps it. */
  async function advance(st0: State, was: State | null,
    secret = false, fault?: unknown) {
    const filed = was ? await onFile(st0, was) : { base: was };
    if ("refused" in filed) return filed.refused!;
    const base = filed.base;
    const sw = await socialOf(st0);
    // the product may only now be named: what is known of it goes in
    const now = await stamp(d.ports);
    const st1 = now ? await marketingPrefillFromProfile(d.profile, st0, now)
      : st0;
    const r: Run = { was: st0, cur: st1, notice: st0.notice, sa: sw, wrong: 0,
      bad: [], refused: 0,
      form: await d.form?.(st1.client, st1.order) ?? [] };
    await read(r, fault);
    if (r.fault) return quiet(r, base);
    const files = marketingTurnFiles(r.cur);
    const known = [await marketingProfileShown(d.profile, st1),
      await marketingEarlierTalks(d.ports.store, st1,
          st1.turns.filter((x) => x.from === "client").at(-1)?.text),
      st1.service === "paid-social"
        ? `${adsNeedsNote()}\n${adsMediaNote()}` : undefined]
      .filter(Boolean).join("\n") || undefined;
    for (let n = 0; n < (d.tries ?? 4); n++) {
      const at = await stamp(d.ports);
      if (!at) return marketingRefuse("no-clock", "no clock");
      const input: MarketingIntakeAgentInput = { ...inputOf(
        await marketingWithoutRemoved(d.profile, r.cur), r.notice, r.sa,
        known), browse: marketingChatBrowser(d, r.cur) };
      d.step?.("studying");
      input.pictures = await marketingPictureNames(d.ports, r.cur.client);
      const t = await d.agent(input).catch(asError);
      if (t instanceof Error) {
        if (marketingNoTry(t)) r.fault = t;
        else r.notice = `the agent failed: ${t.message}`;
        break;
      }
      let go: Go | "safe";
      try {
        const passed = await gates(r, t, at, files);
        // the step is told first: the client sees it while the watch reads
        if (passed === "on" && d.watch) d.step?.("checking-brief");
        go = passed === "on" ? await watched(r, t, at) : passed;
      } catch (e) {
        if (!marketingNoTry(e)) throw e;
        r.fault = e;
        break;
      }
      if (go === "safe") return safely(r, at, base);
      if (go === "refuse") return refuseFacts(r.cur, r.bad, base);
      if (go === "stop") break;
      if (go === "on") return close(r, t, at, sw, base, secret);
    }
    return r.fault ? quiet(r, base) : hold(r, base);
  }

  /** Every gate in turn; the first that stops the turn says so. */
  async function gates(r: Run, t: Turn, at: string,
    files: MarketingTurnFile[]): Promise<Go> {
    const f = faults(r, t, files);
    if (f !== "on") return f;
    const unseen = await marketingClaimFault(d, r.cur, t.say);
    if (unseen) {
      if (++r.wrong > 1) { r.bad = [unseen]; return "refuse"; }
      r.notice = unseen;
      return "again";
    }
    const k = await taken(r, t, at);
    r.reading = k === "review" && d.watch
      ? ask(r, t, { ...r.cur, ready: true }) : undefined;
    return k === "review" ? checked(r, t, at) : k;
  }

  /** The chat of a client that is still open. */
  async function open(client: string) {
    const held = await load(client);
    if (!held.ok) return marketingChatUnheld(held);
    if (held.record.safeRoad) {
      return marketingRefuse("safe-road", MARKETING_SAFE_ROAD);
    }
    if (held.record.status !== "open") {
      return marketingRefuse("closed", "the client has confirmed");
    }
    return held;
  }

  return { load, save, keep, advance, socialOf, surveyed, open };
}

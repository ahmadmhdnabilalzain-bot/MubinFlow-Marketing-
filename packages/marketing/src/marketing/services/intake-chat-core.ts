// The core of the intake chat: the store of its record and the loop
// that runs the agent until a turn passes the gates (the facts of the
// files, the owner terms, the brief's own checks, the survey of the
// client's site, the social topics and the reviewer's yes), then keeps
// the turn. Split out of `intake-chat.ts` with no change.
import { marketingExampleFault, marketingExamplesFilled }
  from "./intake-chat-examples";
import { marketingOrderNote } from "./service-order";
import {
  marketingIntakeAsked, marketingIntakeJudged,
} from "./talks-n";
import {
  marketingChatKey, marketingChatSplit, type MarketingIntakeChatState,
  type MarketingIntakeReview, adsMediaNote, adsNeedsNote,
} from "@payroll/contract";
import { marketingOk, marketingRefuse } from "../ports";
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
  marketingNeedsResearch, marketingResearched,
} from "./intake-chat-positioning";
import { marketingPrefillFromStudy } from "./intake-chat-prefill";
import {
  marketingSocialCheck, type MarketingSocialAnswers,
} from "./intake-chat-social";
import { marketingTestimonialsSaid } from "./testimonial-form";
import { marketingWordTurns } from "./chat-words";
import { marketingEarlierTalks } from "./intake-chat-history";
import { marketingStudyOf } from "./intake-chat-study";
import { marketingChatBrowser, marketingTurnFault }
  from "./intake-chat-web";
import {
  asError, inputOf, reviewInput, sourcesOf, stamp, termsOf, theirsOf,
} from "./intake-chat-turn";
import {
  MARKETING_SECRET_SAID, marketingLastBlanked, marketingScrubbed,
} from "./intake-scrub";
import type {
  MarketingIntakeAgentInput, MarketingIntakeChatDeps,
} from "./intake-chat-types";
import { marketingKeepRecord } from "./survey-keep";
import {
  MARKETING_SAFE_ROAD, marketingSafeRoad, marketingWatchInput,
  type MarketingWatchVerdict,
} from "./intake-chat-watch";
import { marketingActionsFault, marketingActionsKept }
  from "./intake-chat-actions";
import { marketingFormFault, marketingFormGuide }
  from "./intake-chat-order-form";
import { marketingReadApply, marketingReadLines }
  from "./intake-chat-read";
import { marketingWatched } from "./intake-watch-talk";

type State = MarketingIntakeChatState;
type Turn = Awaited<ReturnType<MarketingIntakeChatDeps["agent"]>>;
/** What one try of the loop holds, and what the gates say to do next:
 * try again, give up the loop, or go on. */
type Run = { was: State; cur: State; notice: string | undefined;
  sa: MarketingSocialAnswers | undefined;
  /** Replies the watch has refused in this turn of the client. */
  /** What the client typed into the order's forms. */
  form: string[];
  refused: number;
  /** The watch, already reading beside the final review. */
  reading?: Promise<MarketingWatchVerdict | Error> | undefined };
type Go = "again" | "stop" | "on";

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

export function marketingChatCore(d: MarketingIntakeChatDeps) {
  /** `ref` is a client, or `client/service` for a service's own chat. */
  const load = (ref: string) => {
    const r = marketingChatSplit(ref);
    return d.ports.store.get(r.client, "intake-chat",
      marketingChatKey(r.client, r.service));
  };
  /** Writes the record only over the one this call read (`base`;
   * null: there was none), so a slow call never undoes a newer one. */
  const save = (st: State, base: State | null) =>
    d.ports.store.transaction(st.client, async (tx) => {
      const key = marketingChatKey(st.client, st.service);
      const now = await tx.get(st.client, "intake-chat", key);
      const same = now.ok
        ? JSON.stringify(now.record) === JSON.stringify(base)
        : base === null;
      return same ? marketingKeepRecord(tx, st.client, "intake-chat", st, key)
        : marketingRefuse("changed", "the chat moved on meanwhile; "
          + "read it again and say it once more");
    });
  const failed = (w: { code: string; message: string }) => marketingRefuse(
    w.code === "changed" ? "changed" : "store-failed", w.message);
  async function keep(st: State, base: State | null) {
    const w = await save(st, base);
    return w.ok ? marketingOk({ state: st, say: lastSaid(st) }) : failed(w);
  }

  /** The reviewer's yes or no on the brief now, kept on the state. */
  async function review(st: State, at: string, words?: string) {
    d.step?.("checking-brief");
    const talk = { client: st.client, order: st.order, at };
    const { open, silent } = await marketingIntakeAsked(d.ports.store,
      { ...talk, words });
    if (silent) return { silent: true as const };
    const input = { ...reviewInput(
      await marketingWithoutRemoved(d.profile, st)),
    ...(open.length ? { open } : {}),
    lines: marketingReadLines(st) };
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
    if (v instanceof Error) return { error: v.message };
    const read = marketingReadApply(st, v.lines);
    if ("error" in read) return { error: read.error };
    // the reviewer's verdict moves its talk with the onboarding agent
    const j = await marketingIntakeJudged(d.ports.store, { ...talk,
      enough: v.enough, gaps: v.gaps, words: v.words }, d.ruler)
      .catch(asError);
    if (j instanceof Error) return { error: j.message };
    const r: MarketingIntakeReview = { enough: j.enough,
      gaps: v.gaps.map((g) => marketingChatClean(g)).filter(Boolean),
      later: (v.later ?? []).map((g) => marketingChatClean(g))
        .filter(Boolean),
      by: "account-manager",
      briefVersion: st.briefVersion,
      scenario: marketingChatScenario(st) ?? "new", at,
      whole: read.whole };
    return { state: { ...read.state, review: r,
      ready: r.enough && read.short.length === 0 },
    held: j.held, short: read.short };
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

  /** The reply against the files' facts, then against the owner terms. */
  function faults(r: Run, t: Turn, files: MarketingTurnFile[]): Go {
    const bad = marketingUploadFaults(t.say, files, r.cur.uploads.length,
      undefined, marketingDistinctFiles(r.cur.uploads).length);
    if (bad.length > 0) {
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
    const a = marketingChatApply(r.cur, t, at);
    if (!a.ok) { r.notice = a.problems.join("; ");
      return "again"; }
    // after the address itself is allowed: was it opened, and told?
    const unopened = await marketingExampleFault(d, r.cur, t);
    if (unopened) { r.notice = unopened; return "again"; }
    const so = r.sa ? marketingSocialCheck(r.sa, t, a.wantsReview) : null;
    if (so && !so.ok) { r.notice = so.notice; return "again"; }
    r.cur = marketingActionsKept(r.cur, a.state, t.actions);
    r.notice = undefined;
    if (t.orderForm) r.cur = { ...r.cur,
      orderForm: { ...r.cur.orderForm, ...t.orderForm } };
    if (so?.ok) r.sa = so.answers;
    if (a.site) r.cur = await surveyed(r.cur, a.site, at);
    if (t.benchmarks) r.cur = await marketingExamplesFilled(d, r.cur);
    if (d.research && marketingNeedsResearch(r.cur)) {
      d.step?.("researching");
      r.cur = await marketingResearched(d.research, r.cur, at);
    }
    if (a.site) return "again";
    return a.wantsReview ? "review" : "on";
  }

  /** The brief's own checks, then the reviewer's yes. */
  async function checked(r: Run, t: Turn, at: string): Promise<Go> {
    const g = marketingChatProblems(r.cur, true);
    if (g.length > 0) { r.notice = `not ready: ${g.join("; ")}`;
      return "again"; }
    const owed = marketingActionsFault(r.cur)
      ?? await marketingFormFault(d.forms, r.cur);
    if (owed) { r.notice = `not ready: ${owed}`; return "again"; }
    const v = await review(r.cur, at, t.words);
    if ("silent" in v) {
      r.notice = "the reviewer's points are still open: give `words`, one "
        + "sentence on what you changed for them";
      return "again";
    }
    if ("error" in v) { r.notice = `the reviewer failed: ${v.error}`;
      return "stop"; }
    r.cur = v.state;
    if (v.short.length) {
      r.notice = `not whole yet, ask the client for exactly this: ${
        v.short.join("; ")}`;
      return "again";
    }
    if (!r.cur.ready) { r.notice = `the reviewer says not enough: ${
      r.cur.review!.gaps.join("; ") || v.held}`; return "again"; }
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
    const next = { ...r.cur, turns: [...kept,
      ...marketingWordTurns("agent" as const, told2, at),
      ...marketingWordTurns("agent" as const, back, at)] };
    delete (next as { notice?: string }).notice;
    if (r.sa && r.sa !== before) {
      const w = await d.social!.write(r.cur.client, r.cur.order, r.sa);
      if (!w.ok) return marketingRefuse("store-failed", w.message);
    }
    const product = await marketingProfileKeep(d.profile, next, r.was);
    await marketingProfileRemember(d.profile, next,
      t.remember?.map((x) => marketingScrubbed(x).words));
    return keep(product ? { ...next, product } : next, base);
  }

  const ask = (r: Run, t: Turn, st: State) => d.watch!.read(
    marketingWatchInput(st, t.say, r.refused > 0, sourcesOf(st, r.form)))
    .catch(asError);

  /** The watch's reading of a reply that passed every other gate. */
  async function watched(r: Run, t: Turn, at: string):
    Promise<Go | "safe"> {
    if (!d.watch) return "on";
    // read beside the review, on the guess that it says yes
    return marketingWatched(d.ports.store, r, await (r.reading
      && r.cur.ready ? r.reading : ask(r, t, r.cur)), t.say, at);
  }

  /** A lost client: the honest line, then the account manager's own
   * answer, told at once. It sells nothing. */
  async function safely(r: Run, at: string, base: State | null,
    files: MarketingTurnFile[], known: string | undefined) {
    const why = (r.notice ?? "")
      .replace(/^your reply was not sent: |\. Answer again\.$/g, "");
    const st = await marketingSafeRoad(d.watch!, r.cur, why, at);
    const t = await d.agent({ ...inputOf(st, why, r.sa, known),
      takenOver: true }).catch(asError);
    const say = t instanceof Error || faults(r, t, files) !== "on"
      ? "" : t.say;
    return keep(say ? { ...st, turns: [...st.turns,
      ...marketingWordTurns("agent" as const, say, at)] } : st, base);
  }

  /** No turn passed: the record is held, not ready, with the notice.
   * The words stay unanswered, so a later try takes them up. */
  async function hold(r: Run, base: State | null) {
    const held = { ...r.cur, ready: false,
      notice: r.notice ?? "the agent gave no turn" };
    const w = await save(held, base);
    return w.ok ? marketingRefuse("agent-refused", held.notice) : failed(w);
  }

  /** Runs the agent until a turn passes the gates, then keeps it. */
  async function advance(st0: State, base: State | null,
    secret = false) {
    const sw = await socialOf(st0);
    // the product may only now be named: what is known of it goes in
    const now = await stamp(d.ports);
    const st2 = now ? await marketingPrefillFromProfile(d.profile, st0, now)
      : st0;
    const held = st2.orderForm ? undefined
      : await d.forms?.held?.(st2.client, st2.order, st2.service);
    const st1 = held ? { ...st2, orderForm: held } : st2;
    const r: Run = { was: st0, cur: st1, notice: st0.notice, sa: sw,
      refused: 0,
      form: await d.form?.(st1.client, st1.order) ?? [] };
    const files = marketingTurnFiles(st0);
    const known = [await marketingProfileShown(d.profile, st1),
      await marketingEarlierTalks(d.ports.store, st1),
      st1.service === "paid-social"
        ? `${adsNeedsNote()}\n${adsMediaNote()}` : undefined]
      .filter(Boolean).join("\n") || undefined;
    const tries = d.tries ?? 4;
    const why = new Set<string>();
    for (let n = 0; n < 2 * tries; n++) {
      // tries spent, or the watcher refused twice: the account manager
      const takenOver = n >= tries || r.refused > 1;
      const at = await stamp(d.ports);
      if (!at) return marketingRefuse("no-clock", "no clock");
      const input: MarketingIntakeAgentInput = { ...inputOf(
        await marketingWithoutRemoved(d.profile, r.cur),
        takenOver ? [...why].join("\n") : r.notice, r.sa, known),
        browse: marketingChatBrowser(d, r.cur) };
      const form = await marketingFormGuide(d.forms, r.cur);
      if (form) input.orderForm = form;
      const path = await marketingOrderNote(d.ports.store, r.cur);
      if (path) input.orderOfWork = path;
      d.step?.("studying");
      const t = await d.agent(takenOver ? { ...input, takenOver } : input)
        .catch(asError);
      if (t instanceof Error) {
        r.notice = `the agent failed: ${t.message}`.slice(0, 400);
        break;
      }
      const passed = await gates(r, t, at, files);
      // the step is told first: the client sees it while the watch reads
      if (passed === "on" && d.watch) d.step?.("checking-brief");
      const go = passed === "on" ? await watched(r, t, at) : passed;
      if (go === "safe") return safely(r, at, base, files, known);
      if (go === "stop") break;
      if (go === "on") return close(r, t, at, sw, base, secret);
      if (r.notice) why.add(r.notice);
    }
    return hold(r, base);
  }

  /** Every gate in turn; the first that stops the turn says so. */
  async function gates(r: Run, t: Turn, at: string,
    files: MarketingTurnFile[]): Promise<Go> {
    const f = faults(r, t, files);
    if (f !== "on") return f;
    const unseen = await marketingTurnFault(d, r.cur, t);
    if (unseen) { r.notice = unseen; return "again"; }
    const k = await taken(r, t, at);
    r.reading = k === "review" && d.watch
      ? ask(r, t, { ...r.cur, ready: true }) : undefined;
    return k === "review" ? checked(r, t, at) : k;
  }

  /** The chat of a client that is still open. */
  async function open(client: string) {
    const held = await load(client);
    if (!held.ok) return marketingRefuse("no-chat", "no chat is open");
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

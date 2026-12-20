// The intake chat (LEDGER 4lm, 4lq, 4ls): a web agency's discovery
// meeting held by the client-onboarding agent. The agent decides every
// question and writes the draft brief in its own headings. The code
// holds only the gates: the floor facts, the survey of the client's
// own site for an upgrade, a second agent's recorded yes on the brief
// as it now stands (its gaps go back to the first agent, which asks in
// its own words), and the client's confirmation before the signing.
import {
  MARKETING_SECTORS, MarketingIntakeChatState, marketingChatKey,
  marketingChatRef, marketingChatSplit, type MarketingIntakeReview,
  type MarketingIntakeUpload, type MarketingSignedIntake,
  type MarketingIntakeService, type MarketingSiteFinding,
} from "@payroll/contract";
import {
  marketingOk, marketingRefuse, type MarketingPorts,
} from "../ports";
import {
  marketingChatApply, type MarketingIntakeAgentTurn,
} from "./intake-chat-apply";
import {
  marketingDistinctFiles, marketingFactsText, marketingTurnFiles,
  marketingUploadFaults,
  type MarketingTurnFile,
} from "./intake-chat-facts";
import {
  marketingChatClean, marketingChatMissing, marketingChatProblems,
  marketingChatReviewed, marketingChatScenario,
} from "./intake-chat-fields";
import {
  marketingPrefillAtStart, marketingPrefillFromStudy,
} from "./intake-chat-prefill";
import {
  MARKETING_CONFIRM_HINT, MARKETING_NOT_YET, marketingDeliverablesHash,
  marketingIntakeSet, marketingIsConfirmWord,
} from "./intake-chat-sets";
import { marketingOwnerTermProblem } from "../owner-terms-gate";
import {
  marketingSocialCheck, marketingSocialGuide, marketingSocialOpen,
  type MarketingSocialAnswers, type MarketingSocialGuide,
  type MarketingSocialPort, type MarketingSocialTurn,
} from "./intake-chat-social";
import { marketingSignIntake } from "./intake-chat-sign";
import { marketingStudyOf } from "./intake-chat-study";
import type { MarketingIntakeReader } from "./intake-types";
import { marketingKeepRecord } from "./survey-keep";
import type { SurveyOptions } from "./survey";

/** The owner terms a turn breaks (LEDGER 4kl, 4gl, 4qq, 4ru): what
 * the client reads (`say`) and the brief the agent keeps, each at its
 * place; null when the turn keeps them. */
function termsOf(t: { say: string; brief?: { heading: string;
  text: string }[] | undefined }): string | null {
  const found = [marketingOwnerTermProblem(t.say, "reply"),
    ...(t.brief ?? []).map((b) => marketingOwnerTermProblem(
      `${b.heading}\n${b.text}`, "brief"))];
  return found.find((x) => x !== null) ?? null;
}

/** What the agent is given at each turn. */
export type MarketingIntakeAgentInput = {
  state: MarketingIntakeChatState;
  /** Required answers still to be given. */
  floorMissing: string[];
  /** Answers already known (sign-up, the site study): ask the client
   * only to confirm or correct them, in one short line. */
  prefilled: { field: string; value: string; source: string }[];
  /** Everything that still stops the hand-over, in words. */
  open: string[];
  /** The sectors we hold, for the agent to resolve the client's words
   * to one. Never shown to the client (LEDGER 4pi). */
  sectors: readonly string[];
  /** Facts of the client's site from the survey (upgrade only). */
  siteFacts: MarketingSiteFinding[];
  /** The files of this turn, exactly as the record holds them (LEDGER
   * 4pt, am-1): the reply is checked against them. */
  turnFiles: MarketingTurnFile[];
  /** Why the agent's last try was refused, or the reviewer's gaps. */
  notice?: string;
  /** The social order's own topics (SOC-03); absent for others. */
  social?: MarketingSocialGuide;
};

/** The agent that holds the chat: the talk so far in, a turn out. */
export type MarketingIntakeAgent = (i: MarketingIntakeAgentInput) =>
  Promise<MarketingIntakeAgentTurn & { social?: MarketingSocialTurn }>;

/** What the reviewer reads: the draft brief and nothing of the talk. */
export type MarketingIntakeReviewerInput = {
  service: MarketingIntakeService;
  scenario: "upgrade" | "new"; floor: Record<string, string>;
  brief: Record<string, string>; study: MarketingIntakeChatState["study"];
  uploads: { name: string; summary: string }[];
  benchmarks: MarketingIntakeChatState["benchmarks"];
  directionPicked: string | undefined;
  assetsMissing: MarketingIntakeChatState["assetsMissing"];
  deliverables: string[];
};
/** "Enough to write concepts and build: yes or no, and the gaps." */
export type MarketingIntakeVerdict = { enough: boolean; gaps: string[];
  /** Nice to have; never blocks. */ later?: string[] | undefined };
export type MarketingIntakeReviewer =
  (i: MarketingIntakeReviewerInput) => Promise<MarketingIntakeVerdict>;

type Ports = Pick<MarketingPorts, "store" | "files" | "clock" | "site"
  | "publicFigures">;
export type MarketingIntakeChatDeps = { ports: Ports;
  agent: MarketingIntakeAgent; reviewer: MarketingIntakeReviewer;
  /** Reads an uploaded file to text (the intake reader). */
  reader?: MarketingIntakeReader; survey?: SurveyOptions;
  /** The social form record's answers; organic-social is gated by the
   * social topics only when it is given (the host wiring passes it). */
  social?: MarketingSocialPort;
  /** Tries the agent gets for one reply before it is refused. */
  tries?: number };

const stamp = async (p: Ports) => {
  const n = await p.clock.now();
  return n.ok ? n.instant : null;
};

const inputOf = (st: MarketingIntakeChatState, notice?: string,
  social?: MarketingSocialAnswers): MarketingIntakeAgentInput => ({
  state: st, ...(social ? { social: marketingSocialGuide(social) } : {}),
  floorMissing: marketingChatMissing(st),
  prefilled: Object.entries(st.prefilled ?? {}).map(([field, source]) =>
    ({ field, value: st.floor[field]?.value ?? "", source })),
  open: marketingChatProblems(st, true), sectors: MARKETING_SECTORS,
  siteFacts: st.study?.findings ?? [], turnFiles: marketingTurnFiles(st),
  ...(notice ? { notice } : {}) });

function reviewInput(st: MarketingIntakeChatState):
MarketingIntakeReviewerInput {
  return { service: st.service,
    scenario: marketingChatScenario(st) ?? "new",
    benchmarks: st.benchmarks, directionPicked: st.directionPicked,
    assetsMissing: st.assetsMissing,
    deliverables: st.deliverables?.list ?? [],
    floor: Object.fromEntries(Object.entries(st.floor).map(([k, v]) =>
      [k, v.value])), brief: st.brief, study: st.study,
    uploads: st.uploads.map((u) => ({ name: u.name,
      summary: u.summary })) };
}

export function marketingIntakeChat(d: MarketingIntakeChatDeps) {
  /** `ref` is a client, or `client/service` for a service's own chat. */
  const load = (ref: string) => {
    const r = marketingChatSplit(ref);
    return d.ports.store.get(r.client, "intake-chat",
      marketingChatKey(r.client, r.service));
  };
  const save = (st: MarketingIntakeChatState) => d.ports.store.transaction(
    st.client, (tx) => marketingKeepRecord(tx, st.client, "intake-chat",
      st, marketingChatKey(st.client, st.service)));
  async function keep(st: MarketingIntakeChatState) {
    const w = await save(st);
    const last = st.turns.at(-1);
    return w.ok ? marketingOk({ state: st,
      say: last?.from === "agent" ? last.text : "" })
      : marketingRefuse("store-failed", w.message);
  }

  /** The reviewer's yes or no on the brief now, kept on the state. */
  async function review(st: MarketingIntakeChatState, at: string) {
    const v = await d.reviewer(reviewInput(st)).catch((e: unknown) =>
      e instanceof Error ? e : new Error(String(e)));
    if (v instanceof Error) return { error: v.message };
    const r: MarketingIntakeReview = { enough: v.enough,
      gaps: v.gaps.map((g) => marketingChatClean(g, 400)).filter(Boolean)
        .slice(0, 3), later: (v.later ?? []).map((g) =>
        marketingChatClean(g, 400)).filter(Boolean).slice(0, 20),
      by: "account-manager",
      briefVersion: st.briefVersion,
      scenario: marketingChatScenario(st) ?? "new", at };
    return { state: { ...st, review: r, ready: r.enough } };
  }

  /** Runs the agent until a turn passes the gates, then keeps it. */
  async function advance(st0: MarketingIntakeChatState) {
    let cur = st0; let notice = st0.notice;
    const files = marketingTurnFiles(st0); let wrongFacts = 0;
    const sw = await socialOf(st0); let sa = sw;
    for (let n = 0; n < (d.tries ?? 4); n++) {
      const at = await stamp(d.ports);
      if (!at) return marketingRefuse("no-clock", "no clock");
      const t = await d.agent(inputOf(cur, notice, sa)).catch((e: unknown) =>
        e instanceof Error ? e : new Error(String(e)));
      if (t instanceof Error) {
        notice = `the agent failed: ${t.message}`.slice(0, 400);
        break;
      }
      const bad = marketingUploadFaults(t.say, files, cur.uploads.length,
        undefined, marketingDistinctFiles(cur.uploads).length);
      if (bad.length > 0) {
        if (++wrongFacts > 1) return refuseFacts(cur, bad);
        notice = `${bad.join("; ")}. The facts: ${
          marketingFactsText(files)}`.slice(0, 600);
        continue;
      }
      const owed = termsOf(t);
      if (owed) {
        notice = `owner terms refused this reply; say it again without `
          + `what they refuse: ${owed}`.slice(0, 600);
        continue;
      }
      const a = marketingChatApply(cur, t, at);
      if (!a.ok) { notice = a.problems.join("; ").slice(0, 400); continue; }
      const so = sa ? marketingSocialCheck(sa, t, a.wantsReview) : null;
      if (so && !so.ok) { notice = so.notice; continue; }
      cur = a.state; notice = undefined;
      if (so?.ok) sa = so.answers;
      if (a.site) {
        cur = await surveyed(cur, a.site, at);
        continue;
      }
      if (a.wantsReview) {
        const g = marketingChatProblems(cur, true);
        if (g.length > 0) { notice = `not ready: ${g.join("; ")}`; continue; }
        const r = await review(cur, at);
        if ("error" in r) { notice = `the reviewer failed: ${r.error}`;
          break; }
        cur = r.state;
        if (!cur.ready) { notice = `the reviewer says not enough: ${
          cur.review!.gaps.join("; ")}`.slice(0, 1200); continue; }
      }
      const next = { ...cur, turns: [...cur.turns, { from: "agent" as const,
        text: marketingChatClean(t.say, 4000), at }] };
      delete (next as { notice?: string }).notice;
      if (sa && sa !== sw) {
        const w = await d.social!.write(cur.client, cur.order, sa);
        if (!w.ok) return marketingRefuse("store-failed", w.message);
      }
      return keep(next);
    }
    const held = { ...cur, ready: false, notice: (notice
      ?? "the agent gave no turn").slice(0, 1200) };
    const w = await save(held);
    return marketingRefuse("agent-refused", w.ok ? held.notice : w.message);
  }

  /** The social answers kept so far; undefined for other services. */
  const socialOf = async (st: MarketingIntakeChatState) =>
    st.service === "organic-social" && d.social
      ? (await d.social.read(st.client, st.order)) ?? {} : undefined;

  /** The survey of the client's site, and what it tells us. */
  async function surveyed(st: MarketingIntakeChatState, site: string,
    at: string) {
    const study = await marketingStudyOf(d.ports, st.client, site,
      d.survey);
    return { ...st, study, ...marketingPrefillFromStudy(st, study, at) };
  }

  /** Twice wrong about the files: held with the facts, a coded
   * refusal; what the agent said is never kept or shown. */
  async function refuseFacts(cur: MarketingIntakeChatState, bad: string[]) {
    const held = { ...cur, ready: false, notice: bad.join("; ")
      .slice(0, 1200) };
    const w = await save(held);
    return marketingRefuse("reply-out-of-step", w.ok ? "the reply "
      + "does not match the files of the record" : w.message);
  }

  async function open(client: string) {
    const held = await load(client);
    if (!held.ok) return marketingRefuse("no-chat", "no chat is open");
    if (held.record.status !== "open") {
      return marketingRefuse("closed", "the client has confirmed");
    }
    return held;
  }

  return {
    /** Opens the chat of an order; the agent speaks first. */
    async start(i: { client: string; order: string;
      service: MarketingIntakeService }) {
      const at = await stamp(d.ports);
      if (!at) return marketingRefuse("no-clock", "no clock");
      if ((await load(marketingChatRef(i.client, i.service))).ok) {
        return marketingRefuse("exists", "the chat of this service is "
          + "open");
      }
      const pre = await marketingPrefillAtStart(d.ports, i.client,
        i.service, at);
      const st0 = MarketingIntakeChatState.parse({ client: i.client,
        order: i.order, service: i.service, status: "open",
        scenario: null, ready: false, turns: [], floor: pre.floor,
        ...(Object.keys(pre.prefilled).length > 0
          ? { prefilled: pre.prefilled } : {}),
        brief: {}, briefVersion: 0, uploads: [], study: null,
        startedAt: at });
      const first = pre.site === null ? st0
        : await surveyed(st0, pre.site, at);
      return advance({ ...first, scenario: marketingChatScenario(first) });
    },
    /** The client says something; the agent answers. */
    async reply(client: string, words: string) {
      const held = await open(client);
      const at = await stamp(d.ports);
      if (!held.ok) return held;
      const said = marketingChatClean(words, 4000);
      if (said === "" || !at) return marketingRefuse("empty", "say something");
      return advance({ ...held.record, turns: [...held.record.turns,
        { from: "client", text: said, at }] });
    },
    /** The client hands over files, with words if it likes: kept,
     * read, and the agent answers once. */
    async upload(ref: string, files: { name: string;
      bytes: Uint8Array }[], words = "") {
      const { client } = marketingChatSplit(ref);
      const held = await open(ref);
      const at = await stamp(d.ports);
      if (!held.ok) return held;
      if (!at || files.length === 0) {
        return marketingRefuse("empty", "no file given");
      }
      const ups: MarketingIntakeUpload[] = [];
      for (const f of files) {
        const up = await keepFile(d, client, f, at);
        if (!up.ok) return up;
        ups.push(up.upload);
      }
      const said = marketingChatClean(words, 1500);
      const note = ups.map((u) => `[the client uploaded ${u.name}: ${
        u.read ? u.summary : "it could not be read"}]`).join(" ");
      const st = held.record;
      return advance({ ...st, uploads: [...st.uploads, ...ups],
        turns: [...st.turns, { from: "client", at,
          text: `${said} ${note}`.trim().slice(0, 3900) }] });
    },
    /** The agent tries again after it was refused. */
    async resume(client: string) {
      const held = await load(client);
      if (!held.ok) return marketingRefuse("no-chat", "no chat is open");
      return advance(held.record);
    },
    state: (client: string) => load(client),
    /** The client confirms the list: one click on Approve (`click`),
     * or a yes in the set's confirming word or a short synonym ("yes",
     * "ok", "approve", "نعم", "موافق"). The reviewer's yes must stand
     * for this brief and the word is taken on the deliverable list as
     * it now is. The turn keeps the exact words and the time. */
    async confirm(client: string, typed: string, click = false) {
      const held = await load(client);
      const at = await stamp(d.ports);
      if (!held.ok || !at) return marketingRefuse("no-chat", "no chat");
      const st = held.record;
      const set = marketingIntakeSet(st.service);
      const problems = marketingChatProblems(st, true);
      const sa = await socialOf(st);
      if (sa) problems.push(...marketingSocialOpen(sa));
      if (!marketingChatReviewed(st)) problems.push("no recorded yes of "
        + "the reviewer for this brief");
      const said = click ? "[the client pressed Approve]"
        : marketingChatClean(typed, 200);
      if (st.status !== "open" || st.deliverables === undefined) {
        return marketingRefuse("not-ready", MARKETING_NOT_YET);
      }
      if (!click && !marketingIsConfirmWord(set, typed)) {
        return marketingRefuse("not-a-yes", MARKETING_CONFIRM_HINT);
      }
      if (!st.ready || problems.length > 0) {
        return marketingRefuse("not-ready", MARKETING_NOT_YET);
      }
      const list = st.deliverables;
      return keep({ ...st, status: "confirmed", confirmedAt: at,
        deliverables: { ...list, confirmedAt: at,
          confirmedSha256: marketingDeliverablesHash(list.list) },
        turns: [...st.turns, { from: "client", text: said, at }] });
    },
    /** One click on Approve: the same as typing yes. */
    approve(client: string) { return this.confirm(client, "", true); },
    /** The client changes the list after confirming: the chat opens
     * again, the confirmation and the review are cleared, a signed
     * intake file is marked superseded (kept) and the reopening is
     * recorded. The agent reads the list back; the client must type
     * the confirming word again before a new intake is signed. */
    async reopen(client: string, reason: string) {
      const held = await load(client);
      const at = await stamp(d.ports);
      if (!held.ok) return marketingRefuse("no-chat", "no chat is open");
      const st = held.record;
      if (st.status === "open" || st.confirmedAt === undefined) {
        return marketingRefuse("not-confirmed", "the intake was never "
          + "confirmed: there is nothing to reopen");
      }
      const why = marketingChatClean(reason, 500);
      if (why === "" || !at) return marketingRefuse("empty", "say why");
      const { confirmedAt: _c, review: _r, signedRef: _s, ...rest } = st;
      const list = st.deliverables;
      return advance({ ...rest, status: "open", ready: false,
        ...(list ? { deliverables: { list: list.list,
          sha256: list.sha256 } } : {}),
        reopenings: [...(st.reopenings ?? []), { at, reason: why,
          ...(st.signedRef ? { supersededRef: st.signedRef } : {}) }],
        turns: [...st.turns, { from: "client" as const, at,
          text: `[the client reopened the confirmed intake: ${why}]` }] });
    },
    /** Signs the intake of a confirmed chat and keeps it as a file. */
    async handOver(ref: string) {
      const { client } = marketingChatSplit(ref);
      const held = await load(ref);
      const at = await stamp(d.ports);
      if (!held.ok || !at) return marketingRefuse("no-chat", "no chat");
      const s = marketingSignIntake(held.record, at);
      if (!s.ok) return marketingRefuse("not-ready", s.problems.join("; "));
      const f = await d.ports.files.put(client, { purpose: "evidence",
        extension: "json", bytes: new TextEncoder().encode(
          JSON.stringify(s.signed, null, 2)) });
      if (!f.ok) return marketingRefuse("store-failed", f.message);
      const w = await save({ ...held.record, status: "handed-over",
        signedRef: f.ref });
      return w.ok ? marketingOk({ signed: s.signed as MarketingSignedIntake,
        ref: f.ref }) : marketingRefuse("store-failed", w.message);
    },
  };
}

async function keepFile(d: MarketingIntakeChatDeps, client: string,
  f: { name: string; bytes: Uint8Array }, at: string) {
  const name = marketingChatClean(f.name, 120) || "file";
  const ext = (/\.([a-z0-9]{1,8})$/i.exec(name)?.[1] ?? "").toLowerCase();
  const put = await d.ports.files.put(client, { purpose: "other",
    bytes: f.bytes, ...(ext ? { extension: ext } : {}) });
  if (!put.ok) return marketingRefuse("upload-refused", put.message);
  const r = d.reader ? await d.reader({ bytes: f.bytes, extension: ext,
    purpose: "other" }).catch(() => null) : null;
  const upload: MarketingIntakeUpload = { name, ref: put.ref,
    read: r?.ok === true, at,
    summary: r?.ok ? marketingChatClean(r.text, 1000) : "" };
  return marketingOk({ upload });
}

/** The chat service. */
export type MarketingIntakeChat = ReturnType<typeof marketingIntakeChat>;

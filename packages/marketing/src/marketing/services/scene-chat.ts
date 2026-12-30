// The scene chat (LEDGER 4rl, 4lc): after delivery the client moves a
// scene by words, and only the levers the editor schema carries: the
// colour slots, the speed and the density. The agent turns the words
// into settings and says them back; the code holds the gates: a key
// outside the levers is refused in the code's own line, every value is
// checked against its control, the change is recorded only when the
// client confirms what was said back, and it counts as one round
// (4rl). A fact of the client's own is put right at once and uses no
// round. The schema is read, never imported: the host hands it in.
import {
  marketingAnsweringTurns, marketingHolding, marketingRepliedWith,
}
  from "./chat-once";
import { marketingPictureNames } from "./consent-pictures";
import { marketingReadSaid, type MarketingSecondSeat }
  from "./consent-said";
import type { MarketingDeclared } from "@payroll/contract";
import { marketingEarlierTalks } from "./intake-chat-history";
import { marketingCardRefusal } from "./card-words";
import {
  marketingChatHeard, marketingChatSilent, marketingNoTry,
} from "./chat-silence";
import {
  MARKETING_ROUNDS_TEXT, marketingClientBoth, marketingClientLine,
  marketingRoundLine,
} from "@payroll/contract";
import {
  marketingOk, marketingRefuse, type MarketingAnswer, type MarketingPorts,
} from "../ports";
import { marketingAdjustmentRefusal, marketingRoundsLeft,
  MARKETING_ADJUSTMENT_ROUNDS } from "./job-adjust";
import { marketingAdjustmentAsked } from "./job-delivery";
import { marketingWords, marketingWordTurns } from "./chat-words";

export type SceneValue = string | number | boolean;
export type SceneSettings = Record<string, SceneValue>;
/** The part of an editor control the chat reads (the site editor's
 * `MarketingEditorControl` fits it as it is). */
export type SceneControl = { kind: string; key: string; default: unknown;
  min?: number; max?: number };
export type SceneSchema = { name: string;
  controls: readonly SceneControl[] };
export type SceneLever = "colour" | "speed" | "density";
export const MARKETING_SCENE_SPEED_KEY = "scrollRate";
export const MARKETING_SCENE_DENSITY_KEY = "maxDpr";
const WORDS = (l: SceneLever) => marketingClientLine(`scene-chat.${l}`);

/** The lever a control is, or null: it is not the chat's to move. */
function leverOf(c: SceneControl): SceneLever | null {
  if (c.kind === "colour") return "colour";
  if (c.kind !== "range") return null;
  return c.key === MARKETING_SCENE_SPEED_KEY ? "speed"
    : c.key === MARKETING_SCENE_DENSITY_KEY ? "density" : null;
}
/** The controls of the schema the client's words may move. */
export function marketingSceneLevers(s: SceneSchema):
{ lever: SceneLever; control: SceneControl }[] {
  return s.controls.flatMap((c) => {
    const lever = leverOf(c);
    return lever ? [{ lever, control: c }] : [];
  });
}

const HEX6 = /^#[0-9a-f]{6}$/i;
function checked(c: SceneControl, v: unknown): SceneValue {
  if (c.kind === "colour" && typeof v === "string" && HEX6.test(v)) {
    return v.toLowerCase();
  }
  if (c.kind === "range" && typeof v === "number" && Number.isFinite(v)) {
    return Math.min(c.max ?? v, Math.max(c.min ?? v, v));
  }
  throw new Error(`bad value for ${c.key}`);
}

export type SceneAgentInput = {
  /** Pictures of theirs: `consent` speaks of every one. */
  pictures?: string[] | undefined;
  /** The client's other talks, their own words (5bz). */
  earlier?: string | undefined;
  turns: { from: "client" | "agent"; text: string }[];
  /** What it last said back and the client has not yet confirmed. */
  pending?: string | undefined;
  roundsLeft: number;
  /** The controls it may set: key, lever and current value. */
  levers: { key: string; lever: SceneLever; current: unknown }[];
  notice?: string | undefined;
};
/** One turn. `scene` carries `changes`; `fact` carries the fact put
 * right; `outside` is a request the levers cannot meet. */
export type SceneAgentTurn = { say: string;
  kind?: "scene" | "fact" | "outside" | undefined;
  changes?: Record<string, unknown> | undefined;
  fact?: string | undefined; confirmed?: boolean | undefined;
  withdrawn?: boolean | undefined;
  consent?: MarketingDeclared | undefined };
export type SceneAgent = (i: SceneAgentInput) => Promise<SceneAgentTurn>;

export type SceneChatRecord = {
  turns: { from: "client" | "agent"; text: string; at: string;
    answers?: string[] | undefined }[];
  pending?: { at: string; changes: SceneSettings; request: string };
  /** Times in a row the seat gave no answer. */
  silences?: number | undefined;
};
/** Where the chat's turns and pending request are kept. */
export type SceneChatState = {
  get(client: string, job: string): Promise<SceneChatRecord | null>;
  set(client: string, job: string, r: SceneChatRecord): Promise<void>;
};
export function marketingSceneStateMemory(): SceneChatState {
  const m = new Map<string, SceneChatRecord>();
  return { get: async (c, j) => m.get(`${c}/${j}`) ?? null,
    set: async (c, j, r) => { m.set(`${c}/${j}`, r); } };
}

/** The chat's turns and pending request kept in the job's own store, so
 * a request said back in one visit is confirmed in the next. */
export function marketingSceneStateStore(store: MarketingPorts["store"]):
SceneChatState {
  return {
    get: async (client, job) => {
      const g = await store.get(client, "scene-chat", job);
      return g.ok ? { turns: g.record.turns,
        ...(g.record.silences ? { silences: g.record.silences } : {}),
        ...(g.record.pending ? { pending: g.record.pending } : {}) }
        : null;
    },
    set: async (client, job, r) => {
      const had = await store.get(client, "scene-chat", job);
      const rec = { client, jobNumber: job, turns: r.turns,
        ...(r.silences ? { silences: r.silences } : {}),
        ...(r.pending ? { pending: r.pending } : {}) };
      const w = had.ok
        ? await store.replace(client, "scene-chat", rec, had.version)
        : await store.create(client, "scene-chat", rec);
      if (!w.ok) throw new Error(w.message);
    } };
}

type Ports = Pick<MarketingPorts, "store" | "clock">;
export type MarketingSceneChatDeps = { ports: Ports; agent: SceneAgent;
  schema: SceneSchema; state: SceneChatState; tries?: number;
  /** Reads the client's words alone, for consent. */
  second?: MarketingSecondSeat | undefined;
  /** The record already holds these words (a turn tried again): they
   * are not written a second time (5bz). */
  heard?: boolean;
  /** The client messages the turn's reply answers, when the host
   * names them: one reply to them is stored. */
  /** The client messages the turn's words are, when the host names
   * them: the client's turns are marked with them. */
  saying?: (() => string[] | undefined) | undefined;
  answers?: (() => string[] | undefined) | undefined;
  rounds?: number;
  /** The scene's settings now; the schema defaults when absent. */
  current?: () => SceneSettings };
export type SceneAnswer = MarketingAnswer<{ say: string; round?: number;
  settings?: SceneSettings; fact?: string; outside?: true }, string>;

const both = (l: { en: string; ar: string }) => marketingClientBoth(l);
const OUTSIDE = marketingClientLine("scene-chat.outside");
const missing = (l: SceneLever) => ({
  en: marketingClientLine("scene-chat.missing", { word: WORDS(l).en }).en,
  ar: marketingClientLine("scene-chat.missing", { word: WORDS(l).ar }).ar });

type Verdict = { error: string } | { outside: string }
  | { changes: SceneSettings } | { none: true };

/** The code's judgement of the changes a turn proposes. */
function judgeChanges(t: SceneAgentTurn, s: SceneSchema): Verdict {
  const raw = Object.entries(t.changes ?? {});
  if (raw.length === 0) return { none: true };
  const by = new Map(marketingSceneLevers(s).map((l) => [l.control.key,
    l.control]));
  const out: SceneSettings = {};
  for (const [k, v] of raw) {
    const c = by.get(k);
    if (!c) return { outside: outsideLine(k) };
    try { out[k] = checked(c, v); } catch (e) {
      return { error: (e as Error).message };
    }
  }
  return { changes: out };
}
function outsideLine(key: string): string {
  const l = key === MARKETING_SCENE_SPEED_KEY ? "speed"
    : key === MARKETING_SCENE_DENSITY_KEY ? "density" : null;
  return both(l ? missing(l) : OUTSIDE);
}

/** The sentence a recorded round carries. */
const requestOf = (c: SceneSettings) => `Scene: ${Object.entries(c)
  .map(([k, v]) => `${k} to ${String(v)}`).join(", ")}`;
const readback = (say: string, c: SceneSettings) =>
  Object.values(c).every((v) => say.includes(String(v)));

export function marketingSceneChat(d: MarketingSceneChatDeps) {
  const store = d.ports.store;
  const allowed = d.rounds ?? MARKETING_ADJUSTMENT_ROUNDS;
  const levers = marketingSceneLevers(d.schema);
  const settingsNow = () => d.current?.() ?? Object.fromEntries(
    d.schema.controls.map((c) => [c.key, c.default as SceneValue]));
  const finish = async (client: string, job: string, r: SceneChatRecord,
    text: string, at: string, extra: object = {}): Promise<SceneAnswer> => {
    const { silences, ...was } = r;
    const next = { ...was, turns: marketingAnsweringTurns([...r.turns,
      { from: "agent" as const, text, at }], d.answers?.()) };
    await d.state.set(client, job, next);
    await marketingChatHeard(store, client, `scene/${job}`, silences, at);
    return marketingOk({ say: text, ...extra });
  };

  async function reply(client: string, job: string, words: string,
    by: { kind: "client"; id: string }): Promise<SceneAnswer> {
    const card = marketingCardRefusal(words);
    if (card) return card;
    const n = await d.ports.clock.now();
    if (!n.ok) return marketingRefuse("empty", "say something");
    // every word is kept (4za): a long message is several turns
    const turns = marketingWordTurns("client" as const, words, n.instant);
    if (turns.length === 0) return marketingRefuse("empty", "say something");
    const had = (await d.state.get(client, job)) ?? { turns: [] };
    const given = marketingRepliedWith(had.turns, d.answers?.());
    if (given) return marketingOk({ say: given });
    const st: SceneChatRecord = { ...had,
      turns: d.heard ? had.turns : [...had.turns,
        ...marketingHolding(turns, d.saying?.())] };
    // on file before anything reads it
    if (!d.heard) await d.state.set(client, job, st);
    let notice: string | undefined;
    for (let i = 0; i < (d.tries ?? 3); i++) {
      const t = await ask(client, job, st, notice);
      if (t instanceof Error && marketingNoTry(t)) {
        const s = await marketingChatSilent(store, client, `scene/${job}`,
          st.silences, t, n.instant);
        await d.state.set(client, job, { ...st, silences: s.silences });
        return s.refusal;
      }
      if (t instanceof Error) return refuse(client, job, st, t.message);
      await marketingReadSaid({ ...d.ports, second: d.second },
        { client: client, chat: `scene-chat/${job}`, at: n.instant,
          words: words, first: t.consent });
      const out = await conclude(client, job, st, t, by, n.instant);
      if (typeof out !== "string") return out;
      notice = out;
    }
    return refuse(client, job, st, notice ?? "no turn");
  }

  async function ask(client: string, job: string, st: SceneChatRecord,
    notice: string | undefined): Promise<SceneAgentTurn | Error> {
    const left = await marketingRoundsLeft(store, client, job, allowed);
    const now = settingsNow();
    const earlier = await marketingEarlierTalks(store,
      { client: client, own: `scene, job ${job}` },
      st.turns
        .filter((x) => x.from === "client")
        .at(-1)?.text);
    return d.agent({ ...(earlier ? { earlier } : {}),
        pictures: await marketingPictureNames(d.ports, client),
        turns: st.turns.map((x) => ({ from: x.from,
      text: x.text })), pending: st.pending?.request, roundsLeft: left,
    levers: levers.map((l) => ({ key: l.control.key, lever: l.lever,
      current: now[l.control.key] })), notice })
      .catch((e: unknown) => e instanceof Error ? e : new Error(String(e)));
  }

  async function refuse(client: string, job: string, st: SceneChatRecord,
    why: string): Promise<SceneAnswer> {
    await d.state.set(client, job, st);
    return marketingRefuse("agent-refused", why);
  }

  /** The answer, or the notice that sends the agent round again. */
  async function conclude(client: string, job: string, st: SceneChatRecord,
    t: SceneAgentTurn, by: { kind: "client"; id: string },
    at: string): Promise<SceneAnswer | string> {
    const say = marketingWords(t.say);
    if (say === "") return "say is empty";
    if (t.confirmed === true && st.pending) {
      if (t.changes && Object.keys(t.changes).length > 0) return "one "
        + "request for each confirmed message: say the new one back first";
      return confirmed(client, job, st, say, by, at);
    }
    if (t.confirmed === true) return "nothing was said back to confirm";
    if (t.withdrawn === true) return finish(client, job,
      withoutPending(st), say, at);
    if (t.kind === "fact") return finish(client, job, st, say, at,
      { fact: marketingWords(t.fact ?? "") });
    if (t.kind === "outside") return finish(client, job, st,
      both(OUTSIDE), at, { outside: true as const });
    return proposed(client, job, st, t, say, at);
  }

  async function proposed(client: string, job: string, st: SceneChatRecord,
    t: SceneAgentTurn, say: string, at: string): Promise<SceneAnswer | string> {
    const v = judgeChanges(t, d.schema);
    if ("error" in v) return v.error;
    if ("none" in v) return "a scene request carries `changes`";
    if ("outside" in v) return finish(client, job, st, v.outside, at,
      { outside: true as const });
    if (!readback(say, v.changes)) return "say the new values back to "
      + "the client, as they will be set";
    const no = await marketingAdjustmentRefusal(store, client, job,
      d.rounds);
    if (no && no.code !== "rounds-used") {
      return marketingRefuse(no.code, no.message);
    }
    if (no) return finish(client, job, st, both(MARKETING_ROUNDS_TEXT.used),
      at);
    const first = !st.turns.some((x) => x.from === "agent");
    const text = first ? `${say} ${both(MARKETING_ROUNDS_TEXT.included)}`
      : say;
    return finish(client, job, { ...st, pending: { at,
      changes: v.changes, request: requestOf(v.changes) } }, text, at);
  }

  async function confirmed(client: string, job: string, st: SceneChatRecord,
    say: string, by: { kind: "client"; id: string },
    at: string): Promise<SceneAnswer> {
    const p = st.pending as NonNullable<SceneChatRecord["pending"]>;
    const r = await marketingAdjustmentAsked({ store, now: () => at },
      client, job, by, p.request, d.rounds, undefined, d.answers?.());
    if (!r.ok) return r;
    const l = marketingRoundLine(r.round);
    const text = `${say} ${l.ar === l.en ? l.en : `${l.en} / ${l.ar}`}.`;
    return finish(client, job, withoutPending(st), text, at, {
      round: r.round, settings: { ...settingsNow(), ...p.changes } });
  }

  return { reply, state: (client: string, job: string) =>
    d.state.get(client, job) };
}
const withoutPending = (st: SceneChatRecord): SceneChatRecord => {
  const { pending: _p, ...rest } = st;
  return rest;
};

export type MarketingSceneChat = ReturnType<typeof marketingSceneChat>;

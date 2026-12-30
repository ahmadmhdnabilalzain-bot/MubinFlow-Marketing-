// A chat handed to a person and left past its time, with no ruling to
// take: one more message, written by the chat's agent, passed by the
// watch and sent once. The state lies on the safe road itself, so no
// talk holds the order; a seat that gives nothing, or words not passed,
// waits the common clock.
import { HELD_TO } from "../../../../../tools/lib/held-to.mjs";
import {
  marketingSpoken, type MarketingIntakeChatState,
} from "@payroll/contract";
import {
  marketingAnswerBy, marketingTalkWakeSlot,
} from "@payroll/engine/marketing";
import { marketingOk, marketingRefuse, type MarketingStore } from "../ports";
import type { MarketingWatchAfter } from "./intake-watch-after";
import { marketingWordTurns } from "./chat-words";
import { marketingChatRowName, marketingWatchInput }
  from "./intake-chat-watch";
import { marketingWatchLang } from "./intake-watch-lang";
import {
  marketingSupportPassedBy, marketingSupportSay, marketingSupportBlank,
} from "./support-words";
import { marketingSupportLine } from "./support-asked";
import { marketingHeldAlarm } from "./talks-held";
import { marketingWatchSend } from "./intake-watch-sent";
import { marketingRoadAgain, marketingRoadNote }
  from "./intake-road-again";

const PASSER = "account-manager";
const WAITED = "The chat was handed to a person and the client still "
  + "waits. Say so honestly; promise no time, price or result.";

type Env = { store: MarketingStore; now: () => string };
type Chat = { st: MarketingIntakeChatState; version: number };
type Road = NonNullable<MarketingIntakeChatState["safeRoad"]>;

/** True where the hand-over still waits and it is time to ask again. */
function due(st: MarketingIntakeChatState, at: string): boolean {
  const r = st.safeRoad;
  if (!r || r.passed || r.late?.stuck || at < marketingAnswerBy(r.at)
    || st.turns.slice(r.turn + 1).some((x) => x.from === "client")) {
    return false;
  }
  const tries = r.late?.tries ?? [];
  return tries.length === 0 || at >= marketingTalkWakeSlot(tries[0]!,
    tries.length > 1 ? tries.at(-1) : undefined);
}

/** The chat rewritten with `road`, and with `said` added where given. */
async function put(env: Env, c: Chat, road: Road, said?: string) {
  const st = { ...c.st, safeRoad: road, turns: [...c.st.turns,
    ...(said === undefined ? []
      : marketingWordTurns("agent" as const, said, env.now()))] };
  const w = await env.store.replace(c.st.client, "intake-chat", st,
    c.version);
  if (!w.ok) return w;
  c.st = st;
  c.version = w.version;
  return marketingOk({});
}

/** Two drafts and the client may be giving up: the chat's one row says
 * so and names the ways on. Said from what is stored, every pass. */
async function givingUp(env: Env, client: string, name: string,
  order: string, note = "") {
  const figures = `${name}: the client may be giving up${note}. `
    + 'Answer with words '
    + 'or reply {"do":"change"} for one new round; {"do":"own-reply"} with '
    + 'both languages to send your own; {"do":"no-answer-needed"} or '
    + '{"do":"do-not-send"} to end it';
  const got = await env.store.get(client, "alarm", `talk-held/${name}`);
  if (!got.ok) {
    if (!await row(env, client, name, name, figures, order)) {
      throw new Error(`nobody was told of ${name}`);
    }
    return;
  }
  if (got.record.figures === figures) return;
  const w = await env.store.replace(client, "alarm",
    { ...got.record, figures }, got.version);
  if (!w.ok) throw new Error(w.message);
}

/** A write the store would not take: told, and nothing more is bought. A
 * chat that only moved on is read again at the next pass. */
async function refused(env: Env, c: Chat, name: string,
  w: { code: string; message: string }): Promise<never> {
  if (w.code === "invalid-record") {
    const road = c.st.safeRoad!;
    const why = `the line for ${name} could not be kept: ${w.message}`;
    if (!await row(env, c.st.client, `${name} line`, name, why,
      c.st.order)) {
      throw new Error(`nobody was told: ${why}`);
    }
    const marked = await put(env, c, { ...road,
      late: { tries: road.late?.tries ?? [], stuck: true } });
    if (!marked.ok) throw new Error(marked.message);
  }
  throw new Error(w.message);
}

/** The fault row names the matter; what broke is kept beside it. A
 * draft our own review holds (4ts) is said to be that. */
async function fault(env: Env, client: string, name: string, e: unknown,
  order: string) {
  const subject = `${name} fault`, raw = String(e);
  const held = (e as { heldDraft?: unknown } | null)?.heldDraft === true;
  await row(env, client, subject, name, `${name}: ${held
    ? "the line's draft is held by our review"
    : "the watcher cannot run: the line failed twice running"}`, order);
  const got = await env.store.get(client, "alarm", `talk-held/${subject}`);
  if (got.ok && got.record.detail !== raw) {
    await env.store.replace(client, "alarm",
      { ...got.record, detail: raw }, got.version);
  }
}

/** A row of this road: the chat shelf takes its answer. */
const row = (env: Env, client: string, subject: string, name: string,
  figures: string, order: string) => marketingHeldAlarm(env.store, client,
  subject, name, figures, env.now(), "chat", HELD_TO, undefined,
  undefined, undefined, order);

const rowsOf = async (env: Env, client: string, name: string) => {
  const l = await env.store.list(client, "alarm", (a) =>
    a.kind === "talk-held" && (a.subject === name
      || a.subject.startsWith(`${name} `)));
  if (!l.ok) throw new Error(l.message);
  return l.records;
};

/** Closes the open rows of a chat that `which` names. */
async function mended(env: Env, client: string, name: string,
  which: string) {
  for (const { record, version } of await rowsOf(env, client, name)) {
    if (!record.subject.startsWith(which) || record.closedAt !== undefined
      || record.answer !== undefined) continue;
    const w = await env.store.replace(client, "alarm",
      { ...record, closedAt: env.now() }, version);
    if (!w.ok) throw new Error(w.message);
  }
}

/** One asking that sent nothing; `drop` where the line was not passed. */
async function tried(env: Env, c: Chat, drop: boolean, faulted = false,
  refusedNow = false, lost = false) {
  const road = c.st.safeRoad!;
  const noes = (road.late?.noes ?? 0) + (refusedNow ? 1 : 0);
  const late = { tries: [...road.late?.tries ?? [], env.now()],
    ...(noes ? { noes } : {}),
    ...(lost ? { lost: true as const } : {}),
    ...(drop || !road.late?.draft ? {} : { draft: road.late.draft }),
    ...(faulted ? { faulted: true as const } : {}) };
  const w = await put(env, c, { ...road, late });
  if (!w.ok) throw new Error(w.message);
}

async function step(env: Env, ports: MarketingWatchAfter, c: Chat,
  name: string, said?: string): Promise<boolean> {
  const lang = marketingWatchLang(c.st);
  const ruled = said === undefined ? WAITED
    : `${WAITED} A person says: ${said}`;
  const input = (reply: string) => ({
    ...marketingWatchInput(c.st, reply, false), ruled });
  let draft = c.st.safeRoad!.late?.draft;
  if (!draft) {
    const w = await ports.write({ input: input(""), ruled, lang,
      refused: [] });
    draft = w ? { en: marketingSupportLine(w.en),
      ar: marketingSupportLine(w.ar) } : undefined;
    if (!draft || marketingSupportBlank(draft)) {
      await tried(env, c, true);
      return false;
    }
    const road = c.st.safeRoad!;
    const kept = await put(env, c, { ...road,
      late: { ...road.late, tries: road.late?.tries ?? [], draft } });
    if (!kept.ok) await refused(env, c, name, kept);
  }
  const v = await ports.watch(input(marketingSupportSay(draft)));
  if (!v.ok || v.lost || !marketingSpoken(v.words)) {
    // a client who may be giving up is a refusal too
    await tried(env, c, true, false, !v.ok || v.lost, v.lost);
    if (v.lost && (c.st.safeRoad!.late?.noes ?? 0) >= 2) {
      await givingUp(env, c.st.client, name, c.st.order,
        marketingRoadNote(c.st));
    }
    return false;
  }
  const passed = marketingSupportPassedBy(draft, lang, PASSER);
  const { late: _late, ...road } = c.st.safeRoad!;
  const sent = await put(env, c, { ...road, passed }, passed[lang]);
  if (!sent.ok) await refused(env, c, name, sent);
  return true;
}

/** Every waiting hand-over of one client, taken one step. */
export async function marketingWatchLate(env: Env,
  ports: MarketingWatchAfter, client: string,
  out: { acted: number; held: number; failed: number }) {
  await marketingWatchSend(env, client, out);
  const l = await env.store.list(client, "intake-chat",
    (c) => !!c.safeRoad && !c.safeRoad.passed && !c.safeRoad.late?.stuck);
  if (!l.ok) throw new Error(l.message);
  for (const { record: st, version } of l.records) {
    const name = marketingChatRowName(st);
    const c = { st, version };
    // a declared end, or the person's own words, ends the matter
    const end = (await rowsOf(env, client, name))
      .map((x) => x.record.answer).find((a) => a?.reply !== undefined);
    // a person's own words are on their way, and ours are not wanted
    if (end?.reply?.do === "own-reply") continue;
    if (end) {
      const road = st.safeRoad!;
      const done = await put(env, c, { ...road,
        late: { tries: road.late?.tries ?? [], stuck: true } });
      if (done.ok) await mended(env, client, name, name);
      else out.failed += 1;
      continue;
    }
    // a person's answer is taken at once; our own line waits its time
    if (!due(st, env.now())) continue;
    // two refused drafts hold it until words on its row open a round
    const late = st.safeRoad!.late;
    let said: string | undefined;
    if ((late?.noes ?? 0) >= 2) {
      if (late!.lost) {
        await givingUp(env, client, name, st.order, marketingRoadNote(st));
      }
      const since = late!.tries.at(-1)!;
      said = (await rowsOf(env, client, name)).flatMap((x) =>
        x.record.noted ?? []).filter((n) => n.at > since).at(-1)?.words;
      if (said === undefined) continue;
      const { noes: _noes, lost: _lost, ...rest } = late!;
      const opened = await put(env, c,
        { ...st.safeRoad!, late: rest });
      if (!opened.ok) { out.failed += 1; continue; }
    }
    const told = await row(env, client, name, name,
      `a chat handed to a person still waits${marketingRoadNote(st)}`,
      st.order);
    try {
      if (!told) throw new Error(`nobody was told of ${name}`);
      if (await step(env, ports, c, name, said)) out.acted += 1;
      // the line reached the client: every row of the chat is done with
      await mended(env, client, name,
        c.st.safeRoad?.passed ? name : `${name} fault`);
    } catch (e) {
      out.failed += 1;
      // a refused line is already told and closed to further tries
      if (c.st.safeRoad?.late?.stuck) continue;
      // one failed pass is waited out; the second in a row is told
      if (c.st.safeRoad?.late?.faulted) {
        await fault(env, client, name, e, st.order);
      }
      await tried(env, c, false, true);
    }
  }
  await marketingRoadAgain(env, client, out);
}

// The app's own road for two tabs on one chat: one host, a second tab
// that acts at a seeded seam of the first, and what must hold after.
import { vi } from "vitest";
import { CLIENT, jobWorld } from "./job-world";
import { gateChat, ready, talk } from
  "../../../packages/marketing/tests/marketing/services/intake-gate-kit";
import { opening, scripted } from
  "../../../packages/marketing/tests/marketing/services/intake-chat-kit";
import { honest } from
  "../../../packages/marketing/tests/marketing/services/honest-reader";
import { answeredIn, recordTurns, runChat, setChatPeople }
  from "../src/server/chat";
import { desk, deskRecords } from "../src/server/chat-desk-host";
import { DESK, fresh } from "../src/server/chat-desk-state";
import { postFiles, postTalk } from "../src/server/chat-desk-post";
import { threadOf } from "../src/server/data/mine-thread";

export const SEEDS = Number(process.env["SEEDS"] ?? 50);
export const TALK = "website", KEY = `${CLIENT}/${TALK}`;
const FACTS = { licence: "DED 4432", permits: "Permit 88" };
export type W = Awaited<ReturnType<typeof jobWorld>>;
export let w: W;
let chat: any, order: any;

/** Seeded: which seam the second tab acts at, and each seam's wait. */
function dice(seed: number) {
  let n = seed * 2654435761 % 2147483647 || 1;
  return () => (n = n * 48271 % 2147483647) / 2147483647;
}
let seams = 0, roll = dice(1);
export let at = 0;
let other: (() => Promise<unknown>) | undefined;
const started: Promise<unknown>[] = [];
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** A store write or a seat's call: the other tab may act here. */
async function seam() {
  seams += 1;
  if (other && seams === at) {
    const go = other;
    other = undefined;
    started.push(go());
  }
  await sleep(Math.floor(roll() * 4));
}

export async function openHost() {
  let turn = 0;
  // the practice seat of the chat's own tests, each reply in its words
  const seat = scripted((i: any) => {
    const t: any = i.notice ? talk("Noted.") : ready(FACTS);
    return { ...t, say: `${t.say} (${turn += 1})` };
  }).agent;
  const opened = opening(seat);
  setChatPeople({ agent: async (i: any) => { await seam(); return opened(i); },
    reviewer: async (i: any) => { await seam(); return honest(i); },
    reader: async () => { await seam();
      return { ok: true as const, text: "Our menu has ten cakes." }; },
    watch: { read: async () => { await seam(); return { ok: true }; },
      notify: async () => undefined } } as never);
  w = await jobWorld({ brief: false });
  const c = await gateChat();
  await c.say("Permit 88. Licence DED 4432.", ready(FACTS));
  const store = w.kit.ports.store as any;
  chat = { ...await c.record(), client: CLIENT, order: w.orderId,
    status: "open" };
  const made = await store.create(CLIENT, "intake-chat", chat);
  if (!made.ok) throw new Error(made.message);
  order = (await store.get(CLIENT, "signup-order", w.orderId)).record;
  for (const name of ["create", "replace", "transaction"]) {
    const own = store[name].bind(store);
    store[name] = async (...a: unknown[]) => {
      await seam();
      return own(...a);
    };
  }
}
export async function closeHost() {
  vi.useRealTimers();
  await w?.kit.close();
}

export const put = async (kind: string, id: string, record: unknown) => {
  const s = w.kit.ports.store as any;
  const now = await s.get(CLIENT, kind, id);
  if (!now.ok) throw new Error(`reset ${kind}: ${now.message}`);
  const r = await s.replace(CLIENT, kind, record, now.version);
  if (!r.ok) throw new Error(`reset ${kind}: ${r.message}`);
};
export const record = async () => (await (w.kit.ports.store as any)
  .get(CLIENT, "intake-chat", CLIENT)).record;

/** The chat and its talk as they stood before either tab did a thing. */
export async function reset() {
  other = undefined;
  await put("intake-chat", CLIENT, chat);
  await put("signup-order", w.orderId, order);
  await (await deskRecords()).change!(DESK, KEY, (had: any) =>
    ({ ...fresh(CLIENT, TALK), version: (had?.version ?? 0) + 1 }));
}

/** What the server does by itself, until the talk is at rest. The
 * client does nothing more. */
export async function settle() {
  const d = await desk();
  for (let i = 0; i < 600; i += 1) {
    // what the second tab does is sent before the talk is judged
    await Promise.all(started.splice(0));
    await d.run(CLIENT, TALK);
    await sleep(15);
    // the clock moves only while no turn runs: none is made to look hung
    if ((await (await deskRecords()).get<any>(DESK, KEY))?.lease) continue;
    const v = await d.view(CLIENT, TALK);
    if (!v.busy && started.length === 0) return v;
    vi.setSystemTime(Date.now() + 45_000);
    await d.sweep();
  }
  throw new Error("the talk never came to rest");
}

export const owner = () => ({ ...w.owner, client: CLIENT });
export const send = async (id: string, text: string) => {
  const r = await postTalk(owner(), TALK, { id, text });
  if (!r.ok) throw new Error(`send ${id}: ${r.code}`);
};
export const upload = async (id: string, name: string) => {
  const r = await postFiles(owner(), TALK, { id, text: "" },
    [{ name, bytes: new TextEncoder().encode(`menu ${name}`) }]);
  if (!r.ok) throw new Error(`upload ${id}: ${r.code}`);
};
export const press = async () => runChat({ kind: "approve", client: CLIENT,
  shown: (await record()).deliverables.sha256, by: "u-owner-9",
  service: TALK } as never);

/** Faults of one run: `ids` are the messages and files, in order. */
export async function faults(ids: string[]) {
  const out: string[] = [];
  const turns = await recordTurns(CLIENT, TALK);
  const had = new Set(await answeredIn(CLIENT, TALK));
  const places = ids.map((id) => {
    const found = turns.flatMap((t, i) => t.from === "client"
      && t.ids?.includes(`${KEY}/${id}`) ? [i] : []);
    if (found.length === 0) out.push(`${id} not on the record`);
    const from = found.at(-1) ?? turns.length;
    const replied = turns.slice(from + 1).some((t) => t.from === "agent");
    if (!replied && !had.has(`${KEY}/${id}`)) out.push(`${id} unanswered`);
    return found[0] ?? -1;
  });
  if (places.some((p, i) => i > 0 && p < places[i - 1]!)) {
    out.push(`out of order ${places.join(",")}`);
  }
  const words = turns.filter((t) => t.from === "client"
    && !t.text.startsWith("[")).map((t) => t.text);
  if (new Set(words).size !== words.length) out.push("words kept twice");
  const replies = turns.filter((t) => t.from === "agent")
    .map((t) => t.text);
  const noted = replies.filter((t) => t.startsWith("Noted"));
  if (new Set(noted).size !== noted.length) {
    out.push("one reply twice");
  }
  return out;
}

/** Runs `first`, with `second` started at a seeded seam inside it. */
export async function race(seed: number, span: number,
  first: () => Promise<unknown>, second: () => Promise<unknown>,
  ready: () => Promise<unknown> = async () => {}) {
  await reset();
  await ready();
  roll = dice(seed);
  seams = 0;
  at = 1 + (seed * 7) % span;
  other = second;
  const got = await first();
  const view = await settle();
  // a seam the first never reached: the second tab acts after it
  if (other) {
    const late = other as () => Promise<unknown>;
    other = undefined;
    await late();
    return { got, view: await settle() };
  }
  return { got, view };
}

export async function spanOf(first: () => Promise<unknown>,
  ready: () => Promise<unknown> = async () => {}) {
  await reset();
  await ready();
  seams = 0;
  await first();
  await settle();
  return seams;
}

export const quiet = (v: { busy: boolean; extras: { from: string;
  code?: string | undefined }[] }) => [
  ...v.busy ? ["still busy"] : [],
  ...v.extras.filter((e) => e.from === "client" || e.code === "failed"
    || e.code === "refused").map((e) => `shown ${e.code ?? "waiting"}`)];


// Two tabs on one first chat, on the app's own road: whatever the second
// tab does, and whenever, every message and file is answered once, in
// order, without the client writing again; a yes stands or is asked for
// once more in true words.
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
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

vi.mock("../src/server/chat-presence", () => ({
  judgePresence: async () => ({ check: false, more: true }) }));
process.env["MARKETING_AUTH"] = "scripted";

const SEEDS = Number(process.env["SEEDS"] ?? 50);
const TALK = "website", KEY = `${CLIENT}/${TALK}`;
const FACTS = { licence: "DED 4432", permits: "Permit 88" };
type W = Awaited<ReturnType<typeof jobWorld>>;
let w: W;
let chat: any, order: any;

/** Seeded: which seam the second tab acts at, and each seam's wait. */
function dice(seed: number) {
  let n = seed * 2654435761 % 2147483647 || 1;
  return () => (n = n * 48271 % 2147483647) / 2147483647;
}
let seams = 0, at = 0, roll = dice(1);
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

beforeAll(async () => {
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
}, 120_000);
afterAll(async () => { vi.useRealTimers(); await w?.kit.close(); });

const put = async (kind: string, id: string, record: unknown) => {
  const s = w.kit.ports.store as any;
  const now = await s.get(CLIENT, kind, id);
  if (!now.ok) throw new Error(`reset ${kind}: ${now.message}`);
  const r = await s.replace(CLIENT, kind, record, now.version);
  if (!r.ok) throw new Error(`reset ${kind}: ${r.message}`);
};
const record = async () => (await (w.kit.ports.store as any)
  .get(CLIENT, "intake-chat", CLIENT)).record;

/** The chat and its talk as they stood before either tab did a thing. */
async function reset() {
  other = undefined;
  await put("intake-chat", CLIENT, chat);
  await put("signup-order", w.orderId, order);
  await (await deskRecords()).change!(DESK, KEY, (had: any) =>
    ({ ...fresh(CLIENT, TALK), version: (had?.version ?? 0) + 1 }));
}

/** What the server does by itself, until the talk is at rest. The
 * client does nothing more. */
async function settle() {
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

const owner = () => ({ ...w.owner, client: CLIENT });
const send = async (id: string, text: string) => {
  const r = await postTalk(owner(), TALK, { id, text });
  if (!r.ok) throw new Error(`send ${id}: ${r.code}`);
};
const upload = async (id: string, name: string) => {
  const r = await postFiles(owner(), TALK, { id, text: "" },
    [{ name, bytes: new TextEncoder().encode(`menu ${name}`) }]);
  if (!r.ok) throw new Error(`upload ${id}: ${r.code}`);
};
const press = async () => runChat({ kind: "approve", client: CLIENT,
  shown: (await record()).deliverables.sha256, by: "u-owner-9",
  service: TALK } as never);

/** Faults of one run: `ids` are the messages and files, in order. */
async function faults(ids: string[]) {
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
async function race(seed: number, span: number,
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

async function spanOf(first: () => Promise<unknown>,
  ready: () => Promise<unknown> = async () => {}) {
  await reset();
  await ready();
  seams = 0;
  await first();
  await settle();
  return seams;
}

const quiet = (v: { busy: boolean; extras: { from: string;
  code?: string | undefined }[] }) => [
  ...v.busy ? ["still busy"] : [],
  ...v.extras.filter((e) => e.from === "client" || e.code === "failed"
    || e.code === "refused").map((e) => `shown ${e.code ?? "waiting"}`)];

describe("two tabs on one first chat", () => {
  beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); });

  it("B lands while A's turn is being read", async () => {
    const span = await spanOf(() => send("a0", "We open on Saturdays."));
    const bad: string[] = [];
    for (let s = 1; s <= SEEDS; s += 1) {
      const { view } = await race(s, span,
        () => send(`a${s}`, "We open on Saturdays."),
        () => send(`b${s}`, "Our shop is on the corner."));
      const f = [...await faults([`a${s}`, `b${s}`]), ...quiet(view)];
      if (f.length) bad.push(`seed ${s} at ${at}: ${f.join("; ")}`);
    }
    expect({ span: span > 1, bad }).toEqual({ span: true, bad: [] });
  }, 600_000);

  it("an upload in tab 2 during a turn in tab 1", async () => {
    const span = await spanOf(() => send("u0", "We open on Saturdays."));
    const bad: string[] = [];
    for (let s = 1; s <= SEEDS; s += 1) {
      const { view } = await race(s, span,
        () => send(`c${s}`, "We open on Saturdays."),
        () => upload(`f${s}`, `menu${s}.txt`));
      const f = [...await faults([`c${s}`]), ...quiet(view)];
      const r = await record();
      const sent = r.uploads.filter((u: any) => u.name === `menu${s}.txt`);
      if (sent.length !== 1) f.push(`file listed ${sent.length} times`);
      else if (!sent[0].read) f.push("file not read");
      const i = r.turns.findIndex((t: any) =>
        t.text.includes(`menu${s}.txt`));
      const first = r.turns.findIndex((t: any) =>
        t.ids?.includes(`${KEY}/c${s}`));
      const named = r.turns.filter((t: any) =>
        t.text === `[the client sent: menu${s}.txt]`).length;
      if (named !== 1) f.push(`file kept ${named} times`);
      if (first < 0 || i < first) f.push(`file out of order ${first},${i}`);
      if (i < 0 || !r.turns.slice(i + 1).some((t: any) =>
        t.from === "agent")) f.push("file unanswered");
      if (f.length) bad.push(`seed ${s} at ${at}: ${f.join("; ")}`);
    }
    expect({ span: span > 1, bad }).toEqual({ span: true, bad: [] });
  }, 600_000);

  it("B lands just after Approve is pressed", async () => {
    // one turn of the app's own before the press: then Approve is open
    const warm = async () => {
      await send("w", "We deliver in Dubai.");
      await settle();
    };
    const span = await spanOf(press, warm);
    const bad: string[] = [];
    const seen = { stands: 0, again: 0, refused: 0 };
    const told = new Set<string>();
    for (let s = 1; s <= SEEDS; s += 1) {
      const { got, view } = await race(s, span, press,
        () => send(`d${s}`, "Our shop is on the corner."), warm);
      const f = [...await faults([`d${s}`]), ...quiet(view)];
      const r = await record();
      const t = await threadOf(owner(), CLIENT, TALK);
      const intake = t.ok ? t.value.intake : null;
      const said = got as { ok: boolean; message?: string };
      if (r.status !== "open" && !intake?.owed) seen.stands += 1;
      else if (intake && (intake.ready || intake.owed)) {
        // one press is asked, and one press is enough
        if (!said.ok) told.add(said.message ?? "");
        // pressed: the page says it was reopened, or asks once more
        else if (intake.owed) told.add("approve-once");
        else if (r.status === "open") told.add(r.reopenings.at(-1).reason);
        else f.push(`pressed again with no word why: ${r.status}`);
        const again = await press();
        if (!again.ok) f.push(`asked again, refused: ${again.message}`);
        else if (said.ok) seen.again += 1;
        else seen.refused += 1;
        const now = (await record()).status;
        if (now === "open") f.push("the second press did not stand");
      } else f.push(`no yes and no way to one: ${r.status} ${said.message}`);
      if (f.length) bad.push(`seed ${s} at ${at}: ${f.join("; ")}`);
    }
    console.log("APPROVE", JSON.stringify({ span, ...seen }));
    console.log("TOLD", JSON.stringify([...told]));
    expect({ span: span > 1, bad }).toEqual({ span: true, bad: [] });
  }, 600_000);
});

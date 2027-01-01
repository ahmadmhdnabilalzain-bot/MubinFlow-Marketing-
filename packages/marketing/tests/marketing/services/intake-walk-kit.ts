// The walk's world: dice, what a client says, files whose words matter
// and whose reads are slow, fail or never end, and what must always hold.
import { marketingChatKey } from "@payroll/contract";
import { marketingListMissing, marketingRecordOf }
  from "../../../src/marketing";
import { marketingMustRuled }
  from "../../../src/marketing/services/must-rulings";
import { CLIENT } from "./intake-chat-kit";
import { gateChat } from "./intake-gate-kit";
import { licenceSaid } from "./honest-reader";

export const dice = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export type Truth = "yes" | "no" | "unclear";
export const WORDS: [Truth, string][] = [["yes", "DED 4432"],
  ["yes", "Our licence is DED 9911"], ["no", "We have none"],
  ["no", "We have no licence"], ["no", "Correction: cancelled last month"],
  ["unclear", "in process"], ["unclear", "scratch that"]];
export const CHAT = ["We open at nine.", "Any news?", "ok"];
/** Takes a message past one turn's length. */
export const PADDING = " We are new in town.".repeat(220);

export type Fate = "read" | "slow" | "fails" | "never";
type Held = { free: () => void };

/** The real chat, its files read by a reader the walk drives. */
export async function walked(roll: () => number) {
  const fates = new Map<string, Fate>();
  const slow: Held[] = [];
  const done = { slow: 0, fails: 0, never: 0 };
  const read = async ({ bytes }: { bytes: Uint8Array }) => {
    const text = new TextDecoder().decode(bytes);
    // a reader is told no name: a walked file ends with its own
    const fate = fates.get(/(\S+)$/.exec(text)?.[1] ?? "") ?? "read";
    const ok = { ok: true as const, text };
    if (fate !== "read") done[fate] += 1;
    if (fate === "never") return new Promise<typeof ok>(() => {});
    if (fate === "slow") {
      await new Promise<void>((free) => { slow.push({ free }); });
    }
    return fate === "fails" ? { ok: false as const, code: "unreadable",
      message: "no" } : ok;
  };
  const c = await gateChat({ read: read as never, readLimitMs: 500 });
  const sent = { words: [] as string[], files: [] as string[] };
  return { ...c, fates, slow, sent, done };
}
export type Walked = Awaited<ReturnType<typeof walked>>;

/** Whether the order's money is in. */
export async function isPaid(c: Walked, order: string) {
  const r = await c.store.get(CLIENT, "signup-order", order);
  return r.ok && r.record.state === "paid";
}

export async function pay(c: Walked, order: string) {
  await c.store.create(CLIENT, "signup-order", { id: order,
    client: CLIENT, period: { start: "2026-12-01", end: "2026-12-31",
      days: 31 }, lines: [{ kind: "service", description: "Site",
      quantity: 1, unitFils: 100, netFils: 100 }], netFils: 100,
    grossFils: 100, state: "paid", notices: [],
    createdAt: "2026-12-01T08:00:00.000Z" } as never);
}

/** What is wrong with the chat as it stands now, if anything. Payment
 * open is read first, so a write landing meanwhile cannot excuse it. */
export async function broken(c: Walked, order: string, ruled: boolean) {
  // a paid order takes no money again, whatever is written after
  const open = !await isPaid(c, order) && (await marketingListMissing(
    c.store, CLIENT, "website", order)).length === 0;
  if (!open) return undefined;
  const st = await c.record();
  if (st.uploads.some((u) => u.reading || u.waiting)) {
    return "payment open while a file is unread";
  }
  const said = licenceSaid(marketingRecordOf(st)
    .filter((l) => l.who !== "us").map((l) => l.text));
  return ruled || said === "yes" ? undefined
    : `payment open on "${said}"`;
}

/** What must hold whenever nothing is in flight. `turned`: the client
 * has moved since our team last ruled, so a row now due is raised. */
export async function settled(c: Walked, turned: boolean) {
  // a ruling reaches the chat when it is next loaded
  const st = await marketingMustRuled(c.store, await c.record());
  const theirs = st.turns.filter((t) => t.from === "client")
    .map((t) => t.text).join("").replace(/\s+/g, "");
  if (st.turns.some((t) => t.text.startsWith("[the client ") && !t.event)) {
    return "a note of ours a client page would show";
  }
  const lost = c.sent.words.find((w) =>
    !theirs.includes(w.replace(/\s+/g, "").slice(0, 60)));
  if (lost) return `words lost: ${lost.slice(0, 60)}`;
  const gone = c.sent.files.find((n) =>
    !st.uploads.some((u) => u.name === n));
  if (gone) return `file lost: ${gone}`;
  const last = st.turns.map((t) => t.from).lastIndexOf("client");
  const reply = st.turns.slice(last + 1)
    .filter((t) => /licen[cs]e|رخص/i.test(t.text));
  if (reply.length > 1) return "asked twice in one reply";
  // a row is due while the record says the licence is lacking or unclear
  const must = st.musts?.["licence"];
  const unproven = licenceSaid(marketingRecordOf(st)
    .filter((l) => l.who !== "us").map((l) => l.text)) !== "yes";
  const owed = unproven && (must && !must.closed && !must.ruling
    || st.floor["licence"] && !st.confirmedAt);
  if (turned && owed && (await c.rows()).length === 0) return (
    "no row for our team");
  return undefined;
}

/** As the chat desk does for every client's message: while the chat is
 * open and their words have no reply, the turn is run again. */
export async function deskResumes(c: Walked) {
  for (let n = 0; n < 4; n += 1) {
    const st = await c.record();
    if (st.status !== "open" || st.turns.at(-1)?.from !== "client") return;
    await c.h.chat.resume(CLIENT);
  }
}

/** Words from another tab land on a chat that still owes an answer. */
async function movedOn(c: Walked) {
  const key = marketingChatKey(CLIENT, "website");
  const had = await c.store.get(CLIENT, "intake-chat", key);
  const last = had.ok ? had.record.turns.at(-1) : undefined;
  // on an approved chat a client's words reopen it: never written so
  if (had.ok && had.record.status === "open" && last?.from === "client") {
    await c.store.replace(CLIENT, "intake-chat", { ...had.record,
      turns: [...had.record.turns, { ...last, text: "One more thing." }],
    }, had.version);
  }
}

/** Looks, and sometimes presses Approve or lands another act, before
 * each write of the chat. */
export function betweenWrites(c: Walked, roll: () => number,
  other: () => number, look: () => Promise<void>) {
  const write = c.store.transaction.bind(c.store);
  let inside = false;
  c.store.transaction = (async (...a: Parameters<typeof write>) => {
    if (!inside) {
      inside = true;
      try {
        if (roll() < 0.1) await c.h.chat.approve(CLIENT);
        await look();
        if (other() < 0.05) await movedOn(c);
      } finally {
        inside = false;
      }
    }
    return write(...a);
  }) as never;
}

/** Approve got through: a bare yes after it, handed over or not, is
 * answered yes. */
export async function yesAgain(c: Walked, handOver: boolean) {
  if (handOver) await c.h.chat.handOver(CLIENT);
  const again = await c.h.chat.confirm(CLIENT, "yes");
  return again.ok ? undefined : `second yes refused: ${again.message}`;
}

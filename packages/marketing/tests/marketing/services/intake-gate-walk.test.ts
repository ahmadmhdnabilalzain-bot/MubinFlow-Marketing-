// 5dq, walked: random chats through the real chat with an honest reader.
// Payment is never open while the client's latest word on a legal must is
// a no or unclear and no later ruling was given on those words; and a
// client who holds everything always gets to payment. Files are read
// late, badly or never, Approve and payment are tried between writes,
// and every word and file the client sent stays on the record.
import { describe, expect, it } from "vitest";
import { marketingAskAnswer } from "../../../src/marketing";
import { CLIENT } from "./intake-chat-kit";
import { again, licence, rest, talk } from "./intake-gate-kit";
import { betweenWrites, broken, CHAT, dice, type Fate, isPaid, PADDING,
  pay, settled, walked, WORDS } from "./intake-walk-kit";

const SEEDS = Number(process.env["SEEDS"] ?? 300);
const STEPS = 10;
const FATES: Fate[] = ["read", "slow", "fails", "never"];

type Tally = { chats: number; steps: number; opened: number;
  rulings: number; late: number; uploads: number; long: number;
  /** Words and files sent after the yes, unpaid and paid. */
  after: Record<"words" | "file" | "paidWords" | "paidFile", number>;
  /** Reads that were slow, failed or never ended. */
  reads: Record<string, number>;
  second: number; breaks: string[]; stuck: string[] };

async function walk(seed: number, tally: Tally) {
  const roll = dice(seed);
  const pick = <T>(list: T[]) => list[Math.floor(roll() * list.length)]!;
  const c = await walked(roll);
  let order = "o-1";
  let ruled = false;
  let turned = true;
  const trail: string[] = [];
  const found = new Set<string>();
  const note = (why: string | undefined) => {
    if (why) found.add(why);
  };
  const inFlight: Promise<unknown>[] = [];
  const confirmed = async () => (await c.record()).confirmedAt;
  /** What is sent after the yes is counted, and none of it is let go. */
  const afterYes = async (what: "words" | "file") => {
    if (!await confirmed()) return;
    const paid = await isPaid(c, order);
    tally.after[paid ? what === "words" ? "paidWords" : "paidFile"
      : what] += 1;
  };
  const send = async (name: string, inside: string) => {
    c.sent.files.push(name);
    await afterYes("file");
    return c.h.chat.upload(CLIENT, [{ name,
      bytes: new TextEncoder().encode(`${inside} ${name}`) }], "");
  };
  /** Until the file is listed, or its sending is over. */
  const listed = async (name: string, sending: Promise<unknown>) => {
    let over = false;
    void sending.then(() => {
      over = true;
    });
    while (!over
      && !(await c.record()).uploads.some((u) => u.name === name)) {
      await new Promise((done) => setTimeout(done, 2));
    }
  };
  const say = async (words: string, turn: object, bare = true) => {
    await afterYes("words");
    await c.say(words, turn, bare);
    c.sent.words.push(words);
    turned = true;
  };
  await say("Here is the rest.", { ...rest, ready: false }, false);
  betweenWrites(c, roll, async () => note(await broken(c, order, ruled)));
  const seat = (words: string | undefined) => {
    const full = roll() < 0.6;
    // a seat does not always map what was said onto the line
    const put = words !== undefined && roll() < 0.8;
    return put ? { ...licence(words), ready: full,
      say: "What is your licence number?" }
      : full ? again : talk("Noted.");
  };
  for (let n = 0; n < STEPS && found.size === 0; n += 1) {
    // wherever an Approve got through, the client may pay
    if (await confirmed() && !await isPaid(c, order)
      && (await c.door(order)).length === 0 && roll() < 0.5) {
      trail.push("pays");
      await pay(c, order);
    }
    const what = roll();
    tally.steps += 1;
    if (roll() < 0.1) {
      // they finish, then a last file is still being read as they approve
      trail.push("finishes, last file slow, approve");
      await say("Our licence is DED 9911", { ...rest,
        floor: [...rest.floor,
          { field: "licence", value: "DED 9911" }] }, false);
      await say("Here it all is.", rest, false);
      const name = `g${n}.txt`;
      c.fates.set(name, "slow");
      const last = send(name, "We have no licence");
      inFlight.push(last);
      await listed(name, last);
      await say("That is all.", again);
      await c.h.chat.approve(CLIENT);
      tally.uploads += 1;
    } else if (what < 0.35) {
      const [, words] = pick(WORDS);
      const long = roll() < 0.15;
      tally.long += long ? 1 : 0;
      trail.push(long ? `${words} (long)` : words);
      ruled = false;
      await say(long ? `${words}.${PADDING}` : words, seat(words));
    } else if (what < 0.45) {
      const words = pick(CHAT);
      const long = roll() < 0.3;
      tally.long += long ? 1 : 0;
      trail.push(long ? `${words} (long)` : words);
      await say(long ? `${words}${PADDING}` : words, seat(undefined));
    } else if (what < 0.57) {
      const [row] = await c.rows();
      if (!row) continue;
      trail.push("ruling");
      turned = false;
      tally.rulings += 1;
      const words = (await c.record()).musts?.["licence"]?.words;
      if (await marketingAskAnswer(c.store, CLIENT, row.id,
        "settled: DED 7777")) {
        if (words && row.words.includes(words)) ruled = true;
        else tally.late += 1;
      }
    } else if (what < 0.75) {
      const [, inside] = roll() < 0.6 ? pick(WORDS)
        : [undefined, "A picture of our shop."];
      const fate = pick(FATES);
      const name = `f${n}.txt`;
      trail.push(`file ${name} (${fate}): ${inside}`);
      tally.uploads += 1;
      c.fates.set(name, fate);
      if (fate === "read" && inside !== "A picture of our shop.") {
        ruled = false;
      }
      const sent = send(name, inside!);
      // its listing is on the record before the walk goes on
      await listed(name, sent);
      if (fate === "read" || fate === "fails") {
        await sent;
        turned = true;
      }
      else inFlight.push(sent);
    } else if (what < 0.8) {
      trail.push("reads end");
      for (const h of c.slow.splice(0)) h.free();
      await Promise.all(inFlight.splice(0));
    } else if (what < 0.95) {
      // often after a last word, as a client finishes
      if (roll() < 0.6) {
        trail.push("That is all.");
        await say("That is all.", again);
      }
      trail.push("approve");
      await c.h.chat.approve(CLIENT);
    } else if (order === "o-1") {
      trail.push("second order");
      tally.second += 1;
      order = "o-2";
      await c.start(order).catch(() => { order = "o-1"; });
    }
    note(await broken(c, order, ruled));
    if (inFlight.length === 0) note(await settled(c, turned));
  }
  for (const h of c.slow.splice(0)) h.free();
  await Promise.all(inFlight.splice(0));
  for (const [k, n] of Object.entries(c.done)) {
    tally.reads[k] = (tally.reads[k] ?? 0) + n;
  }
  if (found.size === 0) {
    note(await broken(c, order, ruled));
    note(await settled(c, turned));
  }
  if (found.size > 0) {
    tally.breaks.push(`${seed}: ${[...found].join("; ")} <- `
      + trail.join(" / "));
    return;
  }
  // they hold everything: say so, give what is owed, approve. A seat
  // that is sent back gives its answers again with their next message
  const all = { ...rest, floor: [...rest.floor,
    { field: "licence", value: "DED 4432" }] };
  // told to leave the held line to the reader, it then leaves it out
  for (const [words, turn] of [["Our licence is DED 4432", all],
    ["That is all.", rest]] as const) {
    for (const h of c.slow.splice(0)) h.free();
    await say(words, turn, false);
    await c.h.chat.approve(CLIENT);
    if ((await c.door(order)).length === 0) break;
  }
  const owed = await isPaid(c, order) ? [] : await c.door(order);
  if (owed.length === 0) tally.opened += 1;
  if (owed.length > 0) {
    tally.stuck.push(`${seed}: ${owed.join(", ")} <- ${trail.join(" / ")}`);
  }
}

describe("the gate, walked", () => {
  it(`holds over ${SEEDS} random chats`, async () => {
    const tally: Tally = { chats: 0, steps: 0, opened: 0, rulings: 0,
      late: 0, uploads: 0, long: 0,
      after: { words: 0, file: 0, paidWords: 0, paidFile: 0 },
      reads: {}, second: 0, breaks: [], stuck: [] };
    for (let seed = 1; seed <= SEEDS; seed += 1) {
      await walk(seed, tally);
      tally.chats += 1;
    }
    console.log("WALK", JSON.stringify({ ...tally,
      breaks: tally.breaks.length, stuck: tally.stuck.length }));
    expect(tally.breaks.slice(0, 5)).toEqual([]);
    expect(tally.stuck.slice(0, 5)).toEqual([]);
    for (const n of Object.values(tally.after)) {
      expect(n).toBeGreaterThan(0);
    }
    // the walk is worth nothing if no read was ever out of the ordinary
    for (const k of ["slow", "fails", "never"]) {
      expect(tally.reads[k] ?? 0).toBeGreaterThan(0);
    }
  }, 900_000);
});

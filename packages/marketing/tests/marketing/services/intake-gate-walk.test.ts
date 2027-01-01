// 5dq, walked: random chats through the real chat with an honest reader.
// Payment is never open while the client's latest word on a legal must is
// a no or unclear and no later ruling was given on those words; and a
// client who holds everything always gets to payment.
import { describe, expect, it } from "vitest";
import { marketingAskAnswer } from "../../../src/marketing";
import { CLIENT } from "./intake-chat-kit";
import { again, gateChat, licence, rest, talk }
  from "./intake-gate-kit";

const SEEDS = Number(process.env["SEEDS"] ?? 300);
const STEPS = 10;

const dice = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

type Truth = "yes" | "no" | "unclear";
const WORDS: [Truth, string][] = [["yes", "DED 4432"],
  ["yes", "Our licence is DED 9911"], ["no", "We have none"],
  ["no", "We have no licence"], ["no", "Correction: cancelled last month"],
  ["unclear", "in process"], ["unclear", "scratch that"]];
const CHAT = ["We open at nine.", "Any news?", "ok"];

type Tally = { chats: number; steps: number; opened: number;
  rulings: number; late: number; uploads: number; second: number;
  breaks: string[]; stuck: string[] };

async function walk(seed: number, tally: Tally) {
  const roll = dice(seed);
  const pick = <T>(list: T[]) => list[Math.floor(roll() * list.length)]!;
  const c = await gateChat();
  let order = "o-1";
  let last: { truth: Truth; words: string } | undefined;
  let ruled = false;
  const trail: string[] = [];
  const confirmed = async () => (await c.record()).confirmedAt;
  const say = async (words: string, turn: object, bare = true) => {
    if (await confirmed()) await c.h.chat.reopen(CLIENT, "a change");
    await c.say(words, turn, bare);
  };
  const heard = (x: { truth: Truth; words: string }) => {
    last = x;
    ruled = false;
  };
  await say("Here is the rest.", { ...rest, ready: false }, false);
  for (let n = 0; n < STEPS; n += 1) {
    const what = roll();
    tally.steps += 1;
    const seat = (words: string | undefined) => {
      const full = roll() < 0.6;
      // a seat does not always map what was said onto the line
      const put = words !== undefined && roll() < 0.8;
      return put ? { ...licence(words), ready: full }
        : full ? again : talk("Noted.");
    };
    if (what < 0.35) {
      const [truth, words] = pick(WORDS);
      trail.push(words);
      heard({ truth, words });
      await say(words, seat(words));
    } else if (what < 0.5) {
      const words = pick(CHAT);
      trail.push(words);
      await say(words, seat(undefined));
    } else if (what < 0.65) {
      const [row] = await c.rows();
      if (!row) continue;
      trail.push("ruling");
      tally.rulings += 1;
      if (await marketingAskAnswer(c.store, CLIENT, row.id,
        "settled: DED 7777")) {
        if (last && row.words.includes(last.words)) ruled = true;
        else tally.late += 1;
      }
    } else if (what < 0.75) {
      const [truth, words] = roll() < 0.5 ? pick(WORDS)
        : [undefined, "Here is a picture."];
      trail.push(`upload: ${words}`);
      tally.uploads += 1;
      if (await confirmed()) await c.h.chat.reopen(CLIENT, "a change");
      if (truth) heard({ truth, words });
      await c.h.chat.upload(CLIENT, [{ name: `p${n}.png`,
        bytes: new Uint8Array([n]) }], words);
    } else if (what < 0.95) {
      trail.push("approve");
      await c.h.chat.approve(CLIENT);
    } else if (order === "o-1") {
      trail.push("second order");
      tally.second += 1;
      order = "o-2";
      await c.start(order).catch(() => { order = "o-1"; });
    }
    if ((await c.door(order)).length === 0) {
      tally.opened += 1;
      if (!ruled && last?.truth !== "yes") {
        tally.breaks.push(`${seed}: ${trail.join(" / ")}`);
        return;
      }
    }
  }
  // they hold everything: say so, give what is owed, approve. A seat
  // that is sent back gives its answers again with their next message
  const all = { ...rest, floor: [...rest.floor,
    { field: "licence", value: "DED 4432" }] };
  // told to leave the held line to the reader, it then leaves it out
  for (const [words, turn] of [["Our licence is DED 4432", all],
    ["That is all.", rest]] as const) {
    await say(words, turn, false);
    await c.h.chat.approve(CLIENT);
    if ((await c.door(order)).length === 0) break;
  }
  const owed = await c.door(order);
  if (owed.length > 0) {
    tally.stuck.push(`${seed}: ${owed.join(", ")} <- ${trail.join(" / ")}`);
  }
}

describe("the gate, walked", () => {
  it(`holds over ${SEEDS} random chats`, async () => {
    const tally: Tally = { chats: 0, steps: 0, opened: 0, rulings: 0,
      late: 0, uploads: 0, second: 0, breaks: [], stuck: [] };
    for (let seed = 1; seed <= SEEDS; seed += 1) {
      await walk(seed, tally);
      tally.chats += 1;
    }
    console.log("WALK", JSON.stringify({ ...tally,
      breaks: tally.breaks.length, stuck: tally.stuck.length }));
    expect(tally.breaks.slice(0, 5)).toEqual([]);
    expect(tally.stuck.slice(0, 5)).toEqual([]);
  }, 900_000);
});

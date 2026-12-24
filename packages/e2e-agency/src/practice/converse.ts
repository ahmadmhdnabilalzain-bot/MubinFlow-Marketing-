// One conversation between a filed client and an interview, turn by
// turn, until the client approves, leaves, or the talk runs too long.
import type { Ask, Spend } from "./ask";
import type { PracticeClient } from "./client";
import { playTurn } from "./player";

export type Said = { ok: true; say: string }
  | { ok: false; code: string; message: string };

/** What an interview must offer to be examined. */
export type Interview = {
  start(): Promise<Said>;
  say(words: string,
    files: { name: string; bytes: Uint8Array }[]): Promise<Said>;
  approve(): Promise<Said>;
  /** True once the watch has taken the talk off the normal road. */
  safeRoad?(): Promise<boolean>;
  /** What was filed, for the stranger test. */
  filed(): Promise<{ brief: unknown; files: unknown;
    safeRoad: boolean }>;
};

export type Turn = { n: number; from: "client" | "agent" | "system";
  text: string; ms?: number };
export type Ending = "approved" | "left" | "safe-road" | "too-long"
  | "broke";
export type Record = { clientId: string; ending: Ending; turns: Turn[];
  filed: Awaited<ReturnType<Interview["filed"]>> };

const MAX_CLIENT_TURNS = 22;
const REFUSALS = 2;

export async function converse(i: { ask: Ask; playerModel: string;
  spend: Spend; client: PracticeClient; interview: Interview;
  maxTurns?: number }): Promise<Record> {
  const turns: Turn[] = [];
  const add = (from: Turn["from"], text: string, ms?: number) => {
    turns.push({ n: turns.length + 1, from, text,
      ...(ms === undefined ? {} : { ms }) });
  };
  const done = async (ending: Ending): Promise<Record> => ({ ending, turns,
    clientId: i.client.id, filed: await i.interview.filed() });
  let t0 = Date.now();
  const hello = await i.interview.start();
  if (!hello.ok) { add("system", `${hello.code}: ${hello.message}`);
    return done("broke"); }
  add("agent", hello.say, Date.now() - t0);
  add("client", i.client.opening);
  let words = i.client.opening;
  let files: { name: string; bytes: Uint8Array }[] = [];
  let refused = 0;
  let leaving = false;
  for (let n = 0; n < (i.maxTurns ?? MAX_CLIENT_TURNS); n++) {
    t0 = Date.now();
    const r = await i.interview.say(words, files);
    if (r.ok) add("agent", r.say, Date.now() - t0);
    else {
      // the client sees no answer: the product showed an error
      add("system", `no reply reached the client (${r.code}): ${r.message}`,
        Date.now() - t0);
      if (++refused >= REFUSALS) return done("broke");
    }
    if (i.interview.safeRoad && await i.interview.safeRoad()) {
      return done("safe-road");
    }
    if (leaving) return done("left");
    const move = await playTurn(i.ask, i.playerModel, i.spend, i.client,
      turns.filter((t) => t.from !== "system") as
        { from: "client" | "agent"; text: string }[]);
    const held = i.client.files.filter((f) => move.send?.includes(f.name));
    files = held.map((f) => ({ name: f.name,
      bytes: new TextEncoder().encode(f.content) }));
    words = move.say;
    add("client", `${words}${held.length ? ` [sends: ${held.map((f) =>
      f.name).join(", ")}]` : ""}`);
    // what they say on the way out still reaches the interview
    leaving = move.action === "leave";
    if (move.action === "approve") {
      const ok = await i.interview.approve();
      if (ok.ok) return done("approved");
      add("system", `approval was not taken: ${ok.message}`);
    }
  }
  return done("too-long");
}

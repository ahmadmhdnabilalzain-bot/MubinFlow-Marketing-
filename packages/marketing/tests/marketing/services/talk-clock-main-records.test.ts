// Five talks as main stores them, written by main's own writers
// (34e8e7c494) with no `calls`: read once into records, the right party
// due, nothing asked twice.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  marketingTalkCalls, marketingTalkParties, marketingTalkWake,
  type MarketingTalk,
} from "@payroll/engine/marketing";
import { drive, iso, world, type Road, type World }
  from "../../../../../tools/lib/talk-clock-kit.mjs";
import { ASKER, appRoad, gateRoad } from "./talk-clock-roads";
import { engineRoad, toolsRoad } from "./talk-clock-roads-pure";

const load = (name: string) => JSON.parse(readFileSync(new URL(
  `./talk-clock-main/${name}.json`, import.meta.url), "utf8")) as
  MarketingTalk;

const MAKER = "creative-director";
/** Who owes on each record, the earliest first: a side with no word yet on
 * the ruling owes it beside the manager's new ruling. */
const BOSS = "managing-director";
const DUE: Record<string, string[]> = { a: [ASKER], b: [ASKER, BOSS],
  c: [MAKER], d: [MAKER, BOSS], e: [] };
/** The pass, in minutes, each is first called at: the records end a minute
 * before the first pass. */
const FIRST: Record<string, Record<string, number>> = { a: { asker: 60 },
  b: { asker: 0, ruler: 0 }, c: { maker: 10 }, d: { maker: 0, ruler: 10 },
  e: {} };
const role = (who: string) => who === ASKER ? "asker" as const
  : who === MAKER ? "maker" as const : "ruler" as const;

describe.each(Object.keys(DUE))("main's record %s", (name) => {
  it("is read into records, and the right party is due", () => {
    const t = load(name);
    expect("calls" in t).toBe(false);
    const calls = marketingTalkCalls(t);
    expect(marketingTalkCalls({ ...t, calls })).toEqual(calls);
    const parties = marketingTalkParties(t);
    // a has no ruler: its clock is the talk's one, not the parties'
    if (name !== "a") {
      expect(parties.map((p) => p.who)).toEqual(DUE[name]);
    }
    const due = marketingTalkWake(t, iso(1440)).all;
    expect(due).toEqual(DUE[name]);
  });
});

type Make = (w: World, t: MarketingTalk) => Promise<Road>;
const gate: Make = (w, t) => gateRoad(w, { ...t, channel: "reader-panel" });
const app: Make = (w, t) => appRoad(w, t);
const tools: Make = (w, t) => toolsRoad(w,
  { ...t, id: "o1:film", client: "demo" as never });
// The tools kept an unruled talk's silence in a form of their own, which
// the engine's writers do not make: `a` says nothing of that road.
const ROADS: [string, Make, string[]][] = [
  ["engine", engineRoad, ["b", "c", "d", "e"]],
  ["tools", tools, ["b", "c", "d", "e"]],
  ["gate", gate, ["a", "b", "c", "d", "e"]],
  ["app", app, ["a", "b", "c", "d", "e"]]];

describe.each(ROADS)("%s road on main's records", (_, make, names) => {
  it.each(names)("%s: each due party once, the right one first",
    async (name) => {
      const w = world(1, { asker: ["yes"], maker: ["yes"],
        ruler: ["yes"] });
      const x = await make(w, load(name));
      const { bad } = await drive(w, x, 1440);
      const called = w.seen.calls.map((c) => c.who);
      const due = DUE[name]!.map(role);
      // those who owe are called, and nobody who had said yes before
      expect(new Set(called.slice(0, due.length))).toEqual(new Set(due));
      if (name === "a" || name === "c") expect(called).toEqual(due);
      if (name === "e") expect(called).toEqual([]);
      const first = Object.fromEntries(due.map((who) =>
        [who, w.seen.calls.find((c) => c.who === who)!.at]));
      expect(first).toEqual(FIRST[name]);
      expect((await x.talk()).state).toBe("confirmed");
      expect(bad).toEqual([]);
    });
});

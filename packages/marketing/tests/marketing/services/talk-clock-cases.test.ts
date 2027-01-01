// Named cases of a ruled talk's clock, each on every road: the engine's,
// the tools', the release gate's and the app's wake.
import { marketingTalkDueAt, type MarketingTalk }
  from "@payroll/engine/marketing";
import { describe, expect, it } from "vitest";
import {
  drive, iso, world, type Road, type Role, type World,
} from "../../../../../tools/lib/talk-clock-kit.mjs";
import { appRoad, gateRoad } from "./talk-clock-roads";
import { engineRoad, toolsRoad } from "./talk-clock-roads-pure";
import { asksNewThenRepeats, readerBecomesRuler, refusedThenRuled }
  from "./talk-clock-history";

const ALL: [string,
  (w: World, start?: MarketingTalk) => Promise<Road>][] = [
  ["engine", engineRoad], ["tools", toolsRoad], ["gate", gateRoad],
  ["app", appRoad]];

type Script = Partial<Record<Role, string[]>>;
async function play(road: (w: World) => Promise<Road>, script: Script,
  until: number, each = false) {
  const w = world(1, { asker: ["yes"], maker: ["yes"], ruler: ["yes"],
    ...script }, false, each);
  const x = await road(w);
  const got = await drive(w, x, until);
  const at = (who: Role) => [...new Set(w.seen.calls
    .filter((c) => c.who === who).map((c) => c.at))];
  const all = w.seen.calls.map((c) => `${c.who}@${c.at}:${c.did}`);
  return { ...got, at, all, talk: await x.talk(), w };
}

describe.each(ALL)("%s road", (_, road) => {
  it("A: one side's call throws, the other is still asked", async () => {
    const got = await play(road, { asker: ["throw"] }, 30);
    expect(got.at("maker")[0]).toBeDefined();
    expect(got.at("maker")[0]).toBeLessThanOrEqual(got.at("asker")[0]! + 10);
  });
  it("A: the maker's call throws, the asker is still asked", async () => {
    const got = await play(road, { maker: ["throw"] }, 30);
    expect(got.at("asker")[0]).toBeLessThanOrEqual(20);
  });
  it("B: a mute side does not stand the ruler's clock", async () => {
    const got = await play(road, { maker: ["mute"], asker: ["new", "yes"] },
      400);
    const asked = got.w.seen.calls.find((c) => c.did === "new")!.at;
    const next = got.at("ruler").find((m) => m > asked);
    expect(next).toBeLessThanOrEqual(asked + 20);
  });
  it("C: a silent ruler stops neither side", async () => {
    // ruled once, the asker asks anew, then the ruler says nothing
    const got = await play(road, { ruler: ["yes", "mute"],
      asker: ["new", "yes"], maker: ["mute"] }, 1440);
    expect(got.at("maker").length).toBeGreaterThanOrEqual(4);
    expect(got.bad.filter((x) => x.startsWith("maker"))).toEqual([]);
  });
  it("G: a repeat then a new question is answered", async () => {
    const got = await play(road, {
      asker: ["same", "same", "new", "yes"] }, 1440);
    const asked = got.w.seen.calls.find((c) => c.did === "new")!.at;
    const next = got.at("ruler").find((m) => m > asked);
    expect(next).toBeLessThanOrEqual(asked + 10);
    expect(got.talk.state).toBe("confirmed");
    expect(got.bad).toEqual([]);
  });
  it("D: a failing asker is called by the gaps", async () => {
    const got = await play(road, { asker: ["throw"] }, 1440);
    expect(got.at("asker").length).toBeLessThanOrEqual(7);
    expect(got.bad).toEqual([]);
  });
  it("E: a failed hand-up is tried again, and the talk ends", async () => {
    // four silences, then the one above fails on its first call
    const got = await play(road, {
      ruler: ["mute", "mute", "mute", "mute", "throw", "yes"] }, 2880);
    expect(got.at("ruler").length).toBeGreaterThanOrEqual(6);
    expect(got.talk.ruler).toBe("managing-director");
    expect(got.talk.state).toBe("confirmed");
    expect(got.bad).toEqual([]);
  });
  // the other order of G
  it("I: a reader the talk goes up to rules at once", async () => {
    const w = world(1, { asker: ["yes"], maker: ["yes"], ruler: ["yes"] });
    const x = await road(w, readerBecomesRuler(await (await road(w))
      .talk()));
    await x.tick(0);
    expect(w.seen.calls.map((c) => c.who)).toContain("ruler");
  });
  it("J: a silent ruler keeps its gaps past the silences on file",
    async () => {
      const got = await play(road, { ruler: ["mute"] }, 360);
      expect(got.at("ruler")).toEqual([0, 10, 60, 360]);
    });
  it("H: a new question then a repeat is answered", async () => {
    const w = world(1, { asker: ["yes"], maker: ["yes"], ruler: ["yes"] });
    const x = await road(w, asksNewThenRepeats(await (await road(w))
      .talk()));
    const got = await drive(w, x, 100);
    expect(w.seen.calls.filter((c) => c.at === 0).map((c) => c.who))
      .toContain("ruler");
    expect((await x.talk()).state).toBe("confirmed");
    expect(got.bad).toEqual([]);
  });
  it("L: a refusal after it holds the talk: no seat is called", async () => {
    const w = world(1, { asker: ["yes"], maker: ["yes"], ruler: ["yes"] });
    const x = await road(w, refusedThenRuled(await (await road(w))
      .talk(), false));
    for (const min of [0, 10, 60, 360, 1440]) await x.tick(min);
    expect(w.seen.calls).toEqual([]);
    expect((await x.talk()).state).toBe("answered");
    // the gate road's pass is where its row is filed
    if (road !== gateRoad) return;
    const { store } = x as Awaited<ReturnType<typeof gateRoad>>;
    const rows = await store.list("demo-bakery", "alarm");
    expect(rows.ok && rows.records.map((r) => r.record.kind))
      .toContain("talk-held");
  });
});

// the tools road reckons a refusal by a reading of its own
describe.each(ALL.filter(([name]) => name !== "tools"))("%s road",
  (_, road) => {
  it("K: a refusal before the last ruling holds nobody", async () => {
    const w = world(1, { asker: ["yes"], maker: ["yes"], ruler: ["yes"] });
    const x = await road(w, refusedThenRuled(await (await road(w))
      .talk()));
    await x.tick(0);
    expect(w.seen.calls.map((c) => c.who).sort())
      .toEqual(["asker", "maker"]);
    expect((await x.talk()).state).toBe("confirmed");
  });
});

/** A call is made by the first pass at or after its own due time. */
const PASS = 10;

/** `road`, with each call a pass filed held against the time its seat was
 * due on the turns the call saw. The next gap is counted from the call
 * made, so lateness never adds up. */
const timed = (road: (w: World) => Promise<Road>, out: string[]) =>
  async (w: World): Promise<Road> => {
    const x = await road(w);
    return { talk: x.talk, tick: async (min) => {
      const was = await x.talk() as MarketingTalk;
      const from = was.calls?.length ?? 0;
      await x.tick(min);
      const t = await x.talk() as MarketingTalk;
      (t.calls ?? []).slice(from).forEach((c, i) => {
        // as the talk stood: a pass that ends it changes what is owed
        const due = marketingTalkDueAt({ ...was,
          turns: t.turns.slice(0, c.seen),
          calls: t.calls!.slice(0, from + i) }, c.by);
        const late = due === undefined ? NaN
          : (Date.parse(iso(min)) - Date.parse(due)) / 60_000;
        // the clock stands still within a pass, so what one pass files
        // is answered exactly one pass on; a gap is never a pass late
        const filed = late === PASS
          && was.turns.some((y) => Date.parse(y.at) === Date.parse(due!));
        if (!(late >= 0 && late < PASS) && !filed) {
          out.push(`${c.by}@${min}: ${late}`);
        }
      });
    } };
  };

it("F: all roads make the same calls in order, each by the first pass "
  + "at or after its own due time", async () => {
  const script: Script = { ruler: ["mute", "yes"],
    asker: ["throw", "mute", "new", "yes"], maker: ["mute", "same", "yes"] };
  const by: Record<string, { at: number; call: string }[]> = {};
  for (const [name, road] of ALL) {
    const off: string[] = [];
    by[name] = [...new Set((await play(
        timed(road, off), script, 1440, true)).all)]
      .map((c) => {
        const [who, rest] = c.split("@"), [at, did] = rest!.split(":");
        return { at: Number(at), call: `${who}:${did}` };
      }).sort((a, b) => a.at - b.at);
    expect(off, name).toEqual([]);
  }
  // the engine's flow asks a side again within the pass that ruled, so
  // one script instant there can bring two rulings in a row for one call
  const order = (name: string) => by[name]!.map((c) => c.call)
    .filter((c, i, all) => c !== all[i - 1]);
  for (const name of ["tools", "gate", "app"]) {
    expect(order(name), name).toEqual(order("engine"));
  }
  // the asker's new question is new matter: the ruler's answer to it, and
  // nobody's, waits out the gap its earlier silence had grown to
  for (const name of Object.keys(by)) {
    const asked = by[name]!.find((c) => c.call === "asker:new")!;
    const answered = by[name]!.find((c) => c.at >= asked.at
      && c.call.startsWith("ruler:"));
    expect(answered!.at - asked.at, name).toBeLessThanOrEqual(2 * PASS);
  }
});

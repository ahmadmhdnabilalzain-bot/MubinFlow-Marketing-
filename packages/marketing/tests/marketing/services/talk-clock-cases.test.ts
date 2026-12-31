// Named cases of a ruled talk's clock, each on every road: the engine's,
// the tools', the release gate's and the app's wake.
import { describe, expect, it } from "vitest";
import {
  drive, world, type Road, type Role, type World,
} from "../../../../../tools/lib/talk-clock-kit.mjs";
import { appRoad, gateRoad } from "./talk-clock-roads";
import { engineRoad, toolsRoad } from "./talk-clock-roads-pure";

const ALL: [string, (w: World) => Promise<Road>][] = [
  ["engine", engineRoad], ["tools", toolsRoad], ["gate", gateRoad],
  ["app", appRoad]];

type Script = Partial<Record<Role, string[]>>;
async function play(road: (w: World) => Promise<Road>, script: Script,
  until: number) {
  const w = world(1, { asker: ["yes"], maker: ["yes"], ruler: ["yes"],
    ...script });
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
});

/** A store road may be a pass late at a call, and no later. */
const PASS = 10;

it("F: all roads make the same calls in order, none late by more than a "
  + "pass", async () => {
  const script: Script = { ruler: ["mute", "yes"],
    asker: ["throw", "mute", "new", "yes"], maker: ["mute", "same", "yes"] };
  const by: Record<string, { at: number; call: string }[]> = {};
  for (const [name, road] of ALL) {
    by[name] = [...new Set((await play(road, script, 1440)).all)].map((c) => {
      const [who, rest] = c.split("@"), [at, did] = rest!.split(":");
      return { at: Number(at), call: `${who}:${did}` };
    }).sort((a, b) => a.at - b.at);
  }
  process.stdout.write(`DBG ${JSON.stringify(by)}\n`);
  for (const name of ["tools", "gate", "app"]) {
    expect(by[name]!.map((c) => c.call), name)
      .toEqual(by.engine!.map((c) => c.call));
    by[name]!.forEach((c, i) => {
      const late = c.at - by.engine![i]!.at;
      expect(late >= 0 && late <= PASS, `${name} ${c.call}@${c.at}`)
        .toBe(true);
    });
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

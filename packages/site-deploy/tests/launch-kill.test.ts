// The process stops between every two steps of a launch and of a way
// back, on each kind of host: before and after every call to it, and
// before and after every copy kept off it. The next try ends on the
// whole site that was asked for: theirs from before, or an approved
// release of ours, never a mix, and the record says which.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { goLiveElsewhere, rollbackElsewhere, settleElsewhere,
  type ElsewhereInput } from "../src";
import type { Http } from "../src/http";
import type { LaunchState } from "../src/launch/state";
import { memoryBackups } from "./backups";
import { fakePlatform } from "./fake-platforms";
import { DOMAIN, inputOf, siteOf, type Kind } from "./launch-kit";
import { clientHost, theirs, type Host } from "./switch-kit";

let cp: Host;
beforeAll(async () => { cp = await clientHost(); });
afterAll(() => cp.close());

type World = { http: Http; shows(): Promise<string> };
const titled = (s: string) => /<title>(Demo|Two)/.exec(s)?.[1];

/** The live inner page answers 500 while release `of` is the one up. */
const atFault = (world: World, of: string): World => ({ ...world,
  http: async (r) => {
    const res = await world.http(r);
    const u = new URL(r.url);
    return u.hostname === DOMAIN && u.pathname === "/en/"
      && Buffer.from(res.body).toString().includes(`<title>${of} en`)
      ? { ...res, status: 500 } : res;
  } });

function worldOf(kind: Kind): World {
  if (kind !== "cpanel") {
    const host = fakePlatform(kind, DOMAIN);
    return { http: host.http, shows: async () => {
      if (host.state.live === "old") return "old";
      const all = ["index.html", "en/index.html", "ar/index.html"]
        .map((p) => titled(host.live(p) ?? "") ?? "?");
      return new Set(all).size === 1 ? all[0]! : `mix ${all.join()}`;
    } };
  }
  cp.reset();
  const was = theirs(cp);
  return { http: cp.http, shows: async () => {
    if (theirs(cp) !== was) return "their files changed";
    const all = await Promise.all(["/", "/en/", "/ar/"].map((p) =>
      cp.on(p)));
    if (all[0] === "200 THEIR front page"
      && all.slice(1).every((x) => x.startsWith("404"))) return "old";
    const names = all.map((x) => titled(x) ?? "?");
    return new Set(names).size === 1 ? names[0]! : `mix ${names.join()}`;
  } };
}

type Op = { name: string; back: boolean; before: string[]; after: string;
  /** The release asked for, whose inner page is at fault. */
  faulty?: string };
const OPS: Op[] = [
  { name: "first launch", back: false, before: [], after: "Demo" },
  { name: "second launch", back: false, before: ["Demo"], after: "Two" },
  { name: "way back", back: true, before: ["Demo"], after: "old" },
  { name: "way back to the first release", back: true,
    before: ["Demo", "Two"], after: "Demo" },
  { name: "first launch, inner page at fault", back: false, before: [],
    after: "old", faulty: "Demo" },
  { name: "second launch, inner page at fault", back: false,
    before: ["Demo"], after: "Demo", faulty: "Two" }];

/** Stops at step `at`, before it (`sent` false) or after it. */
async function run(kind: Kind, op: Op, at: number, sent: boolean) {
  const world = op.faulty ? atFault(worldOf(kind), op.faulty)
    : worldOf(kind);
  const backups = memoryBackups();
  let state: LaunchState = {};
  const input = (title: string, http: Http): ElsewhereInput => {
    const i = inputOf(kind, http, { files: siteOf(title), backups,
      state: structuredClone(state) });
    return { ...i, save: (s) => { state = structuredClone(s); } };
  };
  for (const title of op.before) {
    await goLiveElsewhere(input(title, world.http));
  }
  const title = op.back ? op.before.at(-1)! : op.faulty ?? op.after;
  let n = 0, dead = false;
  const step = async <T>(go: () => Promise<T>): Promise<T> => {
    if (dead || (++n === at && !sent)) { dead = true; throw new Error(); }
    const got = await go();
    if (n === at) { dead = true; throw new Error("stopped"); }
    return got;
  };
  const first = input(title, (r) => step(() => world.http(r)));
  const stopped: ElsewhereInput = { ...first,
    save: (s) => { if (!dead) first.save(s); },
    backups: { get: backups.get, put: (c, k, b) =>
      step(() => backups.put(c, k, b)) } };
  await (op.back ? rollbackElsewhere : goLiveElsewhere)(stopped)
    .catch(() => undefined);
  const steps = n;
  // the next try, as the order step makes it
  const next = input(title, world.http);
  await settleElsewhere(next);
  const out = await (op.back ? rollbackElsewhere(next)
    : goLiveElsewhere(next));
  return { steps, out, shows: await world.shows(), live: state.live };
}

describe.each(["cpanel", "netlify", "vercel"] as const)("%s", (kind) => {
  it.each(OPS)("$name, stopped between every two steps", async (op) => {
    const { steps } = await run(kind, op, 0, true);
    expect(steps).toBeGreaterThan(3);
    const ends: string[] = [];
    for (let at = 1; at <= steps; at++) {
      for (const sent of [false, true]) {
        const got = await run(kind, op, at, sent);
        const where = `${sent ? "after" : "before"} step ${at}: ${
          JSON.stringify(got.out)}`;
        expect(got.shows, where).toBe(op.after);
        expect(got.live !== undefined, where).toBe(op.after !== "old");
        ends.push(got.shows);
      }
    }
    process.stdout.write(`${kind} | ${op.name} | ${ends.length} stops | `
      + `every next try ended on: ${[...new Set(ends)].join()}\n`);
  }, 600_000);
});

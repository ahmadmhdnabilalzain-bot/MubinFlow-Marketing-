// The process is stopped after every call of a publish, a restore and a
// way back, on each host, with and without a change the client makes in
// between. Whatever happens next, the rule holds.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { goLiveElsewhere, rollbackElsewhere, type ElsewhereInput }
  from "../src";
import type { LaunchState } from "../src/launch/state";
import { memoryBackups } from "./backups";
import { fakeCpanel, ROOT } from "./fake-cpanel";
import { fakePlatform } from "./fake-platforms";
import { inputOf, stopping, type Kind, type Web } from "./rule-kit";

let cp: Awaited<ReturnType<typeof fakeCpanel>>;
beforeAll(async () => { cp = await fakeCpanel("tok_demo_Z9y8x7w6v5u4t3s"
  + "2r1q0"); });
afterAll(() => cp.close());

type World = { http: Web; original(): boolean; ours(): boolean;
  /** The client changes their site; then asks: is it still there? */
  change(): () => boolean };

function cpanelWorld(): World {
  cp.disk.clear();
  cp.dirs.clear();
  cp.dirs.add(ROOT);
  cp.state.roots = { "demo.example": "/home/u/public_html/" };
  cp.put(`${ROOT}/index.html`, Buffer.from("<html>OLD"));
  const at = (p: string) => cp.disk.get(`${ROOT}/${p}`)?.toString();
  return { http: cp.http,
    original: () => at("index.html") === "<html>OLD"
      && !at("en/index.html") && !at("ar/index.html")
      && !at("mf-release.txt"),
    ours: () => !!at("index.html")?.includes("<title>Demo</title>")
      && !!at("en/index.html") && !!at("mf-release.txt"),
    change: () => {
      cp.put(`${ROOT}/index.html`, Buffer.from("<html>THEIRS"));
      return () => at("index.html") === "<html>THEIRS";
    } };
}
function platformWorld(kind: Kind): World {
  const host = fakePlatform(kind as "netlify", "demo.example");
  return { http: host.http,
    original: () => host.state.live === "old",
    ours: () => !!host.live()?.includes("<title>Demo</title>"),
    change: () => {
      const id = host.byClient("<html>THEIRS");
      host.state.queued.add("their-build");
      host.state.made.set("their-build", 900);
      return () => host.state.live === id
        && !host.state.cancelled.includes("their-build");
    } };
}

type Op = { name: string;
  /** Measured first: the hosts here share one stand-in server. */
  plan?(kind: Kind): Promise<number>;
  before(i: ElsewhereInput, n: number): Promise<unknown>;
  run(i: ElsewhereInput): Promise<unknown> };
const publish = { name: "publish", before: async () => {},
  run: goLiveElsewhere };
const way = { name: "way back", before: goLiveElsewhere,
  run: rollbackElsewhere };
/** A restore: what follows a publish that stopped after its writes. */
const restore: Op = { name: "restore",
  plan: (kind) => count(kind, publish), before: async (i, calls) => {
  const stop = stopping(i, calls - 2);
  await goLiveElsewhere(stop.run).catch(() => undefined);
  Object.assign(i.state, stop.left());
}, run: rollbackElsewhere };

const worldOf = (kind: Kind) => kind === "cpanel" ? cpanelWorld()
  : platformWorld(kind);

async function count(kind: Kind, op: Op): Promise<number> {
  const planned = await op.plan?.(kind) ?? 0;
  const w = worldOf(kind);
  let n = 0;
  const http: Web = async (r) => { n++; return w.http(r); };
  const i = inputOf(kind, w.http);
  await op.before(i, planned);
  await op.run({ ...i, options: { ...i.options, http } });
  return n;
}

async function broken(kind: Kind, op: Op, n: number, changed: boolean) {
  const planned = await op.plan?.(kind) ?? 0;
  const w = worldOf(kind);
  const backups = memoryBackups();
  const i = inputOf(kind, w.http, { backups });
  await op.before(i, planned);
  const stop = stopping(i, n);
  await op.run(stop.run).catch(() => undefined);
  const state: LaunchState = stop.left();
  const theirs = changed ? w.change() : undefined;
  const later = inputOf(kind, w.http, { backups, state });
  const pending = !!state.restore?.pending;
  const said = await rollbackElsewhere(later) as
    { ok: boolean; code?: string };
  const at = `${op.name} stopped after call ${n}, ${said.ok ? "ok"
    : said.code}`;
  if (theirs) {
    expect(theirs(), `${at}: the client's change is gone`).toBe(true);
  } else if (said.ok) {
    expect(w.original(), `${at}: said restored`).toBe(true);
  }
  if (!said.ok && pending) {
    expect(later.state.restore?.pending, `${at}: record dropped`)
      .toBe(true);
  }
  // half a site is never left without a record of it
  if (!theirs && !w.original() && !w.ours()) {
    expect(later.state.restore?.pending, `${at}: half and unrecorded`)
      .toBe(true);
  }
}

describe.each(["cpanel", "netlify", "vercel"] as const)("%s", (kind) => {
  it.each([publish, restore, way])("$name, stopped at every call",
    async (op) => {
      const total = await count(kind, op);
      expect(total).toBeGreaterThan(1);
      for (let n = 1; n <= total; n++) {
        for (const changed of [false, true]) {
          await broken(kind, op, n, changed);
        }
      }
    }, 120_000);
});

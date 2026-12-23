// The process stops before and after EVERY call of a publish and of a
// way back on a host of releases, and at that moment the client releases
// something of their own. Theirs is never replaced, and their waiting
// build never cancelled.
import { describe, expect, it } from "vitest";
import { goLiveElsewhere, rollbackElsewhere, settleElsewhere,
  type ElsewhereInput } from "../src";
import type { Http } from "../src/http";
import type { LaunchState } from "../src/launch/state";
import { memoryBackups } from "./backups";
import { fakePlatform } from "./fake-platforms";
import { DOMAIN, inputOf } from "./launch-kit";

const OPS = ["publish", "way back"] as const;

async function run(kind: "netlify" | "vercel", op: typeof OPS[number],
  at: number, sent: boolean, changed: boolean) {
  const host = fakePlatform(kind, DOMAIN);
  const backups = memoryBackups();
  const i = inputOf(kind, host.http, { backups });
  if (op === "way back") await goLiveElsewhere(i);
  let n = 0, dead = false, own = "";
  let saved: LaunchState = structuredClone(i.state);
  const die = (): never => {
    if (!dead && changed) {
      own = host.byClient("<html>THEIRS");
      // after a way back of ours Vercel holds their new one back, so
      // releasing it there is their promote of it
      if (host.state.live !== own) host.byClientChoice(own);
      host.state.queued.add("their-build");
      host.state.made.set("their-build", 900);
    }
    dead = true;
    throw new Error("stopped");
  };
  const http: Http = async (r) => {
    if (dead || (++n === at && !sent)) die();
    const res = await host.http(r);
    if (n === at) die();
    return res;
  };
  const stopped: ElsewhereInput = { ...i, save: (s) => {
    if (!dead) saved = structuredClone(s);
  }, options: { ...i.options, http } };
  const act = op === "publish" ? goLiveElsewhere : rollbackElsewhere;
  await act(stopped).catch(() => undefined);
  return { host, own, calls: n,
    later: inputOf(kind, host.http, { backups, state: saved }) };
}

describe.each(["netlify", "vercel"] as const)("%s", (kind) => {
  it.each(OPS)("%s, stopped at every call", async (op) => {
    const { calls } = await run(kind, op, 0, true, false);
    expect(calls).toBeGreaterThan(3);
    for (let at = 1; at <= calls; at++) {
      for (const sent of [false, true]) {
        for (const changed of [false, true]) {
          const w = await run(kind, op, at, sent, changed);
          const where = `${op}, ${sent ? "after" : "before"} call ${at}, ${
            changed ? "client released" : "no change"}`;
          await settleElsewhere(w.later);
          if (w.own) {
            await rollbackElsewhere(w.later);
            expect(w.host.state.live, where).toBe(w.own);
            expect(w.host.state.cancelled, where)
              .not.toContain("their-build");
            continue;
          }
          // unchanged by them: it ends on theirs-before or wholly ours
          const live = w.host.state.live === "old" ? "before"
            : w.host.live();
          expect(live, where).toMatch(/^before$|<title>Demo<\/title>/);
          expect(w.later.state.release?.pending, where).toBeUndefined();
          await rollbackElsewhere(w.later);
          if (w.later.state.release?.live === undefined
            && w.host.state.live !== "old") {
            expect(w.host.live(), where).toContain("<title>Demo</title>");
          }
        }
      }
    }
  }, 300_000);
});

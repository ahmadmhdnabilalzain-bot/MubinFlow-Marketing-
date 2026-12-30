// The process dies at each write of an answer. A second press and the
// next passes end in the same place as an answer nobody interrupted.
import { describe, expect, it } from "vitest";
import { marketingAnswerFilm } from "@payroll/marketing/marketing";
import { filmWorld, WHO } from "./film-watched-kit";

const DAY1 = "2026-12-07T09:00:00.000Z";
const AFTER = "2026-12-12T16:00:00.000Z";
const LATE = "2026-12-13T09:00:00.000Z";

/** A store and notify that die at the `n`th write. */
function dying(ports: any, n: number) {
  const seen = { writes: 0 };
  const count = () => {
    if (++seen.writes === n) throw new Error("the process died");
  };
  const ops = (s: any) => new Proxy(s, { get: (t, k) => {
    if (k === "create" || k === "replace") {
      return (...a: unknown[]) => { count(); return t[k](...a); };
    }
    if (k === "transaction") {
      return (c: string, step: (tx: unknown) => unknown) =>
        t.transaction(c, (tx: unknown) => step(ops(tx)));
    }
    return typeof t[k] === "function" ? t[k].bind(t) : t[k];
  } });
  const notify = { ...ports.notify, list: ports.notify.list,
    put: (c: string, i: unknown) => { count();
      return ports.notify.put(c, i); } };
  return { ports: { ...ports, store: ops(ports.store), notify }, seen };
}

async function ended(verdict: "goes-on" | "not-good", at: string,
  n: number) {
  const w = await filmWorld();
  await w.post();
  await w.shown();
  await w.pass(DAY1);
  w.clock.set(at);
  const item = (await w.items())[0];
  const p = { action: item.piece, version: item.version, file: item.file,
    verdict, by: WHO, ...(verdict === "not-good" ? { words: "soft" } : {}) };
  const d = dying(w.host.ports, n);
  await marketingAnswerFilm(d.ports, w.client, p).catch(() => "died");
  await marketingAnswerFilm(w.host.ports, w.client, p);
  await w.post();
  await w.pass(AFTER > at ? AFTER : at);
  await w.pass("2027-01-06T09:00:00.000Z");
  const video = (await w.rows("document")).find((x) =>
    x.envelope.artifact === "video-deliverable");
  return { writes: d.seen.writes, state: {
    sent: await w.sent(), watches: (await w.rows("film-watch")).length,
    film: video.envelope.status, items: (await w.items()).length,
    rows: (await w.rows("alarm")).length,
    action: (await w.actions())[0]!.state } };
}

describe("death at each write of an answer", () => {
  it.each([["goes-on", DAY1], ["not-good", DAY1],
    ["goes-on", LATE]] as const)("%s at %s ends the same",
    async (verdict, at) => {
      const whole = await ended(verdict, at, 0);
      expect(whole.writes).toBeGreaterThan(0);
      expect(whole.state.watches).toBe(1);
      for (let n = 1; n <= whole.writes; n++) {
        expect([n, (await ended(verdict, at, n)).state])
          .toEqual([n, whole.state]);
      }
    });
});

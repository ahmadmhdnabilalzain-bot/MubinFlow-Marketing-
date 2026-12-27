// The process dies at any write around the date move and the switch-on,
// and comes back days later: every switch-on still has the full days, no
// campaign is made twice. Stand-ins only.
import { describe, expect, it } from "vitest";
import { addDays, gulfDate } from "../src/ads-core";
import { at, own, rig, type Rig } from "./ads-kit";

const DAY = 24;
type Short = { platform: string; on: string; first: string };

/** A platform that keeps each campaign's first day, and says what was
 * switched on with a first day already past. */
function watched(r: Rig) {
  const first = new Map<string, string>(), short: Short[] = [];
  const live = new Set<string>();
  const clock = { day: "" };
  for (const [x, w] of Object.entries(r.ports.writers)) {
    const build = w!.build, redate = w!.redate!;
    w!.build = async (c, o, p, a) => {
      first.set(x, p.startDate!);
      return build(c, o, p, a);
    };
    w!.redate = async (c, o, b, d) => {
      first.set(x, d.startDate);
      return redate(c, o, b, d);
    };
    w!.start = async () => {
      r.log.push(`start:${x}`);
      live.add(x);
      if (first.get(x)! < clock.day) {
        short.push({ platform: x, on: clock.day, first: first.get(x)! });
      }
    };
  }
  r.ports.run.status = async (_c, _o, x) => live.has(x) ? "live" : "paused";
  return { short, live, clock };
}

/** From the `k`th write on, every write fails: the process is gone. */
function cutAt(r: Rig, k: number) {
  const seen = { n: 0 };
  const undo: (() => void)[] = [];
  const wrap = (on: Record<string, any>, name: string) => {
    const real = on[name];
    if (!real) return;
    on[name] = async (...a: unknown[]) => {
      if (++seen.n >= k) throw new Error("cut");
      return real.apply(on, a);
    };
    undo.push(() => { on[name] = real; });
  };
  for (const n of ["put", "change"]) wrap(r.records as never, n);
  for (const n of ["create", "replace"]) {
    wrap(r.e.host.ports.store as never, n);
  }
  // a dead process calls no platform either
  for (const w of Object.values(r.ports.writers)) {
    for (const n of ["build", "redate", "start"] as const) {
      const real = w![n] as (...a: unknown[]) => Promise<unknown>;
      (w as any)[n] = async (...a: unknown[]) => {
        if (seen.n >= k - 1 && k > 1) throw new Error("cut");
        return real(...a);
      };
      undo.push(() => { (w as any)[n] = real; });
    }
  }
  return { seen, restore: () => undo.forEach((u) => u()) };
}

async function walk(approve: number, gap: number) {
  let writes = 1;
  for (let k = 1; k <= writes; k++) {
    const r = rig(), p = watched(r);
    await r.pay();
    r.st.linked = [own("meta"), own("tiktok")];
    const tick = async (h: number) => {
      p.clock.day = gulfDate(at(h));
      await r.tick(at(h)).catch(() => {});
    };
    await tick(0);
    for (const id of Object.keys((await r.state()).creatives)) {
      await r.yes(id);
    }
    await tick(1);
    const when = approve * DAY + 2;
    await r.yesMoney(at(when));
    const cut = cutAt(r, k);
    await tick(when);
    writes = Math.max(writes, cut.seen.n);
    cut.restore();
    for (let n = 1; n <= 3; n++) await tick(when + gap * DAY * n);
    expect(p.short, `cut at write ${k}`).toEqual([]);
    expect([...p.live].sort(), `cut at write ${k}`)
      .toEqual(["meta", "tiktok"]);
    expect(r.log.filter((l) => l.startsWith("build:")), `write ${k}`)
      .toHaveLength(2);
  }
  return writes;
}

describe("a death around the date move and the switch-on", () => {
  it.each([[20, 5], [0, 5]])(
    "approved on day %i, back %i days later: full days", async (a, g) => {
      expect(await walk(a, g)).toBeGreaterThan(5);
    }, 120_000);
});

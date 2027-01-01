// The daily figures: one row for a platform, open exactly while a day is
// still to be had. Real worker loop, real enqueue site, real readers;
// only the platform's answer is a stand-in.
import { describe, expect, it } from "vitest";
import { serviceJobs } from "../src/service-host";
import { C, doorsHost, drive, openRows, rowOf, type H } from "./doors-kit";

const ROW = "daily-read-instagram";
const day = (n: number) => `2026-12-0${n}`;

/** A platform that answers only the days in `has`; `down` fails all. */
async function platform(name = "instagram") {
  const h = await doorsHost();
  const p = { down: true, lost: new Set<string>(), asked: [] as string[] };
  h.ports.connector.read = (async (_c: string, i: { to: string }) => {
    p.asked.push(i.to);
    if (p.down) return { ok: false, code: "unavailable", message: "away" };
    return { ok: true, answer: { asData: true, platform: name,
      data: { videos: [], days: p.lost.has(i.to) ? []
        : [{ day: i.to, figures: { reach: 5 } }] } } };
  }) as never;
  return { h, p, read: (n: number) => drive(h, () =>
    serviceJobs(h).readDay!(C, name, day(n))) };
}

const again = (h: H, n: number, k: string, name = "instagram") => drive(h,
  () => h.queue.enqueue({ client: C, kind: "daily-read",
    key: `read-day:${name}:${day(n)}:${k}`,
    payload: { platform: name, day: day(n) } }));

const had = async (h: H, n: number, name = "instagram") => {
  const r = await h.ports.store.get(C, "daily-reading",
    `${name}/${day(n)}`);
  return r.ok ? r.record.state : undefined;
};

describe("daily figures and their row", () => {
  it("three days fail; the fourth good one reads them back", async () => {
    const { h, p, read } = await platform();
    for (const n of [1, 2, 3]) await read(n);
    expect(await openRows(h)).toEqual([ROW]);
    p.down = false;
    await read(4);
    for (const n of [1, 2, 3, 4]) expect(await had(h, n)).toBe("read");
    expect(await openRows(h)).toEqual([]);
  });

  it("an old day retried does not close the row of a later one",
    async () => {
      const { h, p, read } = await platform();
      await read(1);
      await read(3);
      p.down = false;
      p.lost.add(day(3));
      await again(h, 1, "r1");
      expect(await had(h, 3)).toBe("failed");
      expect(await openRows(h)).toEqual([ROW]);
      p.lost.clear();
      await again(h, 1, "r2");
      expect(await had(h, 3)).toBe("read");
      expect(await openRows(h)).toEqual([]);
    });

  it("a day the platform cannot give is written once and stays open",
    async () => {
      const { h, p, read } = await platform();
      await read(1);
      p.down = false;
      p.lost.add(day(1));
      await read(5);
      // a lost day is a person's to close
      expect(await openRows(h)).toEqual([ROW]);
      const why = (await rowOf(h, ROW))!.reasons;
      expect(why.filter((r) => r.includes(day(1))
        && r.includes("cannot give"))).toHaveLength(1);
      p.asked.length = 0;
      await read(6);
      expect(p.asked).toEqual([day(6)]);
      // a later stop opens the row again and keeps what was written
      p.down = true;
      await read(7);
      expect((await rowOf(h, ROW))!.reasons.join(" "))
        .toContain("cannot give");
    });

  it("a totals-only platform is not asked for an old day", async () => {
    const { h, p, read } = await platform("tiktok");
    await read(1);
    await read(2);
    expect(await openRows(h)).toEqual(["daily-read-tiktok"]);
    p.down = false;
    p.asked.length = 0;
    await read(3);
    expect(p.asked).toEqual([day(3)]);
    expect((await rowOf(h, "daily-read-tiktok"))!.reasons.join(" "))
      .toContain("today's totals");
    expect(await openRows(h)).toEqual(["daily-read-tiktok"]);
  });

  it("an old totals day retried leaves the latest day's row", async () => {
    const { h, p, read } = await platform("tiktok");
    await read(1);
    p.down = false;
    await read(2);
    p.down = true;
    await read(3);
    p.down = false;
    await again(h, 2, "r1", "tiktok");
    expect(await openRows(h)).toEqual(["daily-read-tiktok"]);
  });
});

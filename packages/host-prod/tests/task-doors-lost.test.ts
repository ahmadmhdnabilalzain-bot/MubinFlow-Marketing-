// A day lost for good is told to someone, always, and a later good read
// does not take it back; a film the viewer found a problem in is not
// done. Real worker loop and real finish handler.
import { describe, expect, it } from "vitest";
import { finishHandler } from "../src/handlers";
import { serviceJobs } from "../src/service-host";
import { C, doorsHost, drive, openRows, rowOf } from "./doors-kit";

const ROW = "daily-read-instagram";
const day = (n: number) => `2026-12-0${n}`;

describe("a day lost for good", () => {
  it("files a row where none is open, kept by later good reads",
    async () => {
      const h = await doorsHost();
      const lost = new Set<string>([day(1)]);
      let down = true;
      h.ports.connector.read = (async (_c: string, i: { to: string }) =>
        down ? { ok: false, code: "unavailable", message: "away" }
          : { ok: true, answer: { asData: true, platform: "instagram",
            data: { videos: [], days: lost.has(i.to) ? []
              : [{ day: i.to, figures: { reach: 5 } }] } } }) as never;
      const read = (n: number) => drive(h, () =>
        serviceJobs(h).readDay!(C, "instagram", day(n)));
      await read(1);
      down = false;
      // a person closed the stop's row, so none is open
      const { clearMatter } = await import(
        "@payroll/marketing-worker-service");
      const { pgRecords } = await import("../src/kv");
      await clearMatter({ records: pgRecords(h.db, h.time.iso) } as never,
        `${C}/stopped/${ROW}`);
      await read(5);
      expect(await openRows(h)).toEqual([ROW]);
      const why = (await rowOf(h, ROW))!.reasons.join(" ");
      expect(why).toContain(day(1));
      expect(why).toContain("A person closes this");
      await read(6);
      expect(await openRows(h)).toEqual([ROW]);
    });
});

describe("a finishing act the viewer found a problem in", () => {
  it("ends not done", async () => {
    const out = await finishHandler(async () => ({ state: "done",
      looked: "problem" }) as never).run({ payload: { job: {} } } as never,
      {} as never);
    expect(out).toMatchObject({ ok: true, done: false });
  });
});

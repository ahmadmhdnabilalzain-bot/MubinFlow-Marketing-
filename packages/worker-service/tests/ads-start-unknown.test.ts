// A start that went through with its answer lost, and a platform that
// cannot yet say so: live, paused and UNKNOWN are three states. While it
// is unknown nothing is moved and nothing is sent again; after a day one
// row asks a person. Stand-ins only.
import { describe, expect, it } from "vitest";
import { AnswerLost } from "../src/ads-ports";
import { at, C, own, rig } from "./ads-kit";

const DAY = 24;
type Read = "throws" | "unknown" | "lags" | "none";

async function lost(read: Read, plain: boolean) {
  const r = rig();
  const sent = { starts: 0, moves: 0, at: -1 };
  let tick = 0;
  for (const w of Object.values(r.ports.writers)) {
    const redate = w!.redate!;
    w!.redate = async (...a) => {
      if (sent.starts > 0) sent.moves++;
      return redate(...a);
    };
    w!.start = async () => {
      sent.starts++;
      sent.at = tick;
      throw plain ? new Error("no answer") : new AnswerLost("no answer");
    };
  }
  if (read === "none") delete r.ports.run.status;
  else {
    r.ports.run.status = async () => {
      if (sent.starts === 0) return "paused";
      if (tick === sent.at) return "paused";
      if (read === "throws") throw new Error("down");
      return read === "unknown" ? "unknown" : "live";
    };
  }
  await r.pay();
  r.st.linked = [own("meta")];
  r.st.form = { ...r.st.form!, platforms: [r.st.form!.platforms[0]!] };
  const run = async (h: number) => { tick = h; await r.tick(at(h)); };
  await run(0);
  for (const id of Object.keys((await r.state()).creatives)) await r.yes(id);
  await run(1);
  await r.yesMoney(at(2));
  await run(2);
  for (let d = 1; d <= 10; d++) await run(2 + d * DAY);
  const rows = (await r.records.list<{ status: string; reasons: string[] }>(
    "senior-queue")).filter((x) => x.key.includes("/unknown-")
    && x.value.status === "open");
  return { r, sent, rows };
}

describe("a start sent with no definite answer", () => {
  it.each(["throws", "unknown", "none"].flatMap((read) =>
    [true, false].map((p) => [read as Read, p] as const)))(
    "read %s (plain %s): nothing moved or sent again, one row",
    async (read, plain) => {
      const t = await lost(read, plain);
      expect(t.sent).toMatchObject({ starts: 1, moves: 0 });
      expect(t.rows).toHaveLength(1);
      expect(t.rows[0]!.value.reasons[0]).toContain("meta-c1");
    });

  it("accepted, then read paused for days: still unknown", async () => {
    const r = rig();
    let starts = 0;
    for (const x of Object.values(r.ports.writers)) {
      x!.start = async () => { starts++; };
    }
    r.ports.run.status = async () => "paused";
    await r.pay();
    r.st.linked = [own("meta"), own("tiktok")];
    await r.tick(at(0));
    for (const id of Object.keys((await r.state()).creatives)) {
      await r.yes(id);
    }
    await r.tick(at(1));
    await r.yesMoney(at(2));
    for (let d = 0; d <= 5; d++) await r.tick(at(2 + d * DAY));
    expect(starts).toBe(2);
    expect(r.log.filter((l) => l.startsWith("redate:"))).toEqual([]);
  });

  it.each([true, false])("a read that lags (plain %s): it is live",
    async (plain) => {
      const t = await lost("lags", plain);
      expect(t.sent).toMatchObject({ starts: 1, moves: 0 });
      expect((await t.r.state()).step).toBe("running");
      expect(t.rows).toEqual([]);
    });
});

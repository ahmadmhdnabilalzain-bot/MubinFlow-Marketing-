// A scheduling order whose posts are out and reported is over: the net
// raises nothing, and a post released later is sent and reported.
import { describe, expect, it } from "vitest";
import { ORDER_KINDS } from "../src/order-net";
import { piece, rig } from "./schedule-kit";

const at = (d: string) => `2027-01-${d}T12:00:00.000Z`;
const HELD = (s: unknown, when: string) =>
  ORDER_KINDS["schedule-order"]!.held(s as never, Date.parse(when));
const yes = { how: "client-signed-in", at: "2026-12-20T09:00:00Z",
  fingerprint: "f1" } as const;

async function run(t: ReturnType<typeof rig>, when: string) {
  await t.tick(when);
  await t.drain(when);
  for (const p of t.fake.posts.values()) {
    (p as { status: string }).status = "published";
  }
  return t.records.get<any>("schedule-order", "demo-bakery/o1");
}

describe("the end of a scheduling order", () => {
  it("handed over, then out, then reported: nothing stands still", async () => {
    const t = rig({ pieces: [piece({ approval: yes,
      publishAt: "2026-12-23T08:00:00.000Z" })],
    cfg: { campaign: false, periodDays: 30 } });
    const stuck: string[] = [];
    let s: any;
    for (const [day, when] of [["21", "2026-12-21T06:00:00.000Z"],
      ["22", "2026-12-22T06:00:00.000Z"], ["24", "2026-12-24T06:00:00.000Z"],
      ["31", "2026-12-31T06:00:00.000Z"], ["05", at("05")]]) {
      s = await run(t, when!);
      if (!s.done) stuck.push(...HELD(s, when!).stuck.map(() => day!));
    }
    expect(stuck).toEqual([]);
    expect(s.done).toBe(true);
    expect(s.reports).toEqual(["2026-12-01"]);
    // one we held comes after the report: the order opens for it
    t.state.pieces.push(piece({ id: "s2", approval: yes,
      publishAt: "2027-01-08T08:00:00.000Z" }));
    expect((await run(t, at("06"))).done).toBeUndefined();
    await run(t, at("09"));
    s = await run(t, at("12"));
    expect(s.reported).toEqual(["s1", "s2"]);
    expect(s.done).toBe(true);
    const told = (await t.records.list<{ en: string }>("client-message"))
      .filter((m) => m.key.includes("/report/"));
    expect(told).toHaveLength(2);
  });
});

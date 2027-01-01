// An ads order goes on month after month under one campaign name; another
// order may not take it. A post with no job is read against its own month.
import { describe, expect, it } from "vitest";
import { marketingPieceIdFor }
  from "../../../src/marketing/services/piece-id";
import { marketingThisPeriod, marketingPostWork }
  from "../../../src/marketing/services/piece-work";
import { marketingIdsCheck }
  from "../../../src/marketing/services/toolhost-ids";
import { marketingFilmWords }
  from "../../../src/marketing/services/film-watch";
import { document, peopleRig } from "./people-kit";
import { createCited } from "./inputs-kit";

const J1 = "C-0001-J001", J2 = "C-0001-J002";
const P1 = "2027-02-01-28d", P2 = "2027-03-01-31d";

async function rigged() {
  const r = await peopleRig();
  const S = r.host.ports.store;
  await S.create(r.client, "client-file", { client: r.client,
    number: "C-0001", strict: false,
    createdAt: "2026-12-01T09:00:00Z" } as never);
  for (const n of [1, 2]) {
    await S.create(r.client, "job", { client: r.client,
      number: `C-0001-J00${n}`, n, kind: "website", title: `Order ${n}`,
      openedBy: { kind: "client", id: "u1" },
      openedAt: "2026-12-01T09:00:00Z" } as never);
  }
  const plan: any = document("paid-media-plan", r.client, {});
  const w = await createCited(S, r.client,
    { ...plan, jobNumber: J1, period: P1 } as never);
  if (!w.ok) throw new Error(w.message);
  const name = plan.body.structure.campaigns[0].name as string;
  const check = (jobNumber: string, period: string) => marketingIdsCheck(
    { run: { client: r.client, task: { jobNumber, period } } } as never,
    S, { document: plan } as never);
  return { r, S, plan, name, check };
}

describe("an ads order across two months", () => {
  it("files its campaign again in month 2", async () => {
    const x = await rigged();
    expect(await x.check(J1, P2)).toBeNull();
  });

  it("keeps the campaign's piece and reads month 2's own", async () => {
    const x = await rigged();
    const w = await createCited(x.S, x.r.client,
      { ...x.plan, jobNumber: J1, period: P2 } as never);
    expect(w.ok).toBe(true);
    const piece = (period: string) => marketingPieceIdFor(x.S, x.r.client,
      x.name, "paid-media-plan", { jobNumber: J1, period });
    expect(await piece(P2)).toBe(await piece(P1));
    const rows = [{ period: P1, v: 2 }, { period: P2, v: 1 }];
    expect(marketingThisPeriod(rows, P2)).toEqual([{ period: P2, v: 1 }]);
    // month 2 with none of its own never takes month 1's
    expect(marketingThisPeriod([rows[0]!], P2)).toEqual([]);
  });

  it("refuses a second ads order that takes the name", async () => {
    const x = await rigged();
    const got = await x.check(J2, P2);
    expect(JSON.stringify(got)).toContain(`${x.name} (use ${x.name} 2)`);
  });
});

describe("a post with no job", () => {
  it("is of the month its due day is in", async () => {
    const x = await rigged();
    const cal: any = document("content-calendar", x.r.client, {});
    const slot = cal.body.postSlots[0].id as string;
    for (const period of [P1, P2]) {
      const w = await createCited(x.S, x.r.client,
        { ...cal, period } as never);
      expect(w.ok).toBe(true);
    }
    for (const [dueAt, period] of [["2027-02-10T09:00:00Z", P1],
      ["2027-03-10T09:00:00Z", P2]] as const) {
      expect(await marketingPostWork(x.S, x.r.client, { dueAt }, slot))
        .toEqual({ period });
    }
  });
});

describe("the team's words on a film", () => {
  it("reach only the order whose post they judged", async () => {
    const tx = {
      list: async () => ({ ok: true, records: [
        { record: { action: "a1", words: "first order's words" } }] }),
      get: async () => ({ ok: true, record: { jobNumber: J1 } }),
    } as never;
    const words = async (jobNumber: string) => (await marketingFilmWords(
      tx, "c", { kind: "submit", artifact: "video-deliverable",
        version: 1, key: "rim-202702-001" },
      { notes: [] as string[] }, { jobNumber }))!.notes;
    expect(await words(J1)).toHaveLength(1);
    expect(await words(J2)).toHaveLength(0);
  });
});

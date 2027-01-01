// Random orders of one client, old and new records mixed, slot ids
// shared on purpose: every post carries its own order's file or waits
// with a row; never another's, never lost, never twice.
import { describe, expect, it } from "vitest";
import { marketingMakePosts } from "../../../src/marketing";
import { marketingPostIdFor }
  from "../../../src/marketing/services/piece-work";
import { document, peopleRig } from "./people-kit";
import { exported, put, rows, S, type R } from "./two-orders-kit";

const MONTHS = [["202702", "2027-02-01-28d"], ["202703", "2027-03-01-31d"],
  ["202704", "2027-04-01-30d"]] as const;

/** One order's month: what of it names the job, and how its export was
 * filed. */
type Cell = { k: number; m: number; job: string; old: boolean;
  work: "job" | "period" | "none"; own: boolean };

function random(seed: number) {
  let a = seed;
  return (n: number) => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return (((t ^ (t >>> 14)) >>> 0) / 4294967296 * n) | 0;
  };
}

function cellsOf(seed: number): { orders: number; cells: Cell[] } {
  const roll = random(seed);
  const orders = 1 + roll(3);
  const cells: Cell[] = [];
  const old = new Set<number>();
  for (let k = 1; k <= orders; k += 1) {
    const start = roll(3), long = 1 + roll(3 - start);
    for (let m = start; m < start + long; m += 1) {
      // two records of one name are one: one old order a month
      const isOld = roll(3) === 0 && !old.has(m);
      if (isOld) old.add(m);
      const work = (["job", "period", "none"] as const)[isOld
        ? roll(3) : roll(4) === 0 ? 1 + roll(2) : 0]!;
      cells.push({ k, m, job: `C-0001-J00${k}`, old: isOld, work,
        own: work === "job" && roll(2) === 0 });
    }
  }
  return { orders, cells };
}

const idOf = (m: number) => `rim_${MONTHS[m]![0]}_001`;
const keyFor = (m: number) => idOf(m).replace(/_/g, "-");

async function filed(orders: number, cells: Cell[]) {
  const r = await peopleRig();
  await S(r).create(r.client, "client-file", { client: r.client,
    number: "C-0001", strict: false,
    createdAt: "2026-12-01T09:00:00Z" } as never);
  for (let n = 1; n <= orders; n += 1) {
    await S(r).create(r.client, "job", { client: r.client,
      number: `C-0001-J00${n}`, n, kind: "website", title: "Website",
      openedBy: { kind: "client", id: "u1" },
      openedAt: "2026-12-01T09:00:00Z" } as never);
  }
  const base: any = document("content-calendar", r.client);
  for (const c of cells) {
    const [month, period] = MONTHS[c.m]!;
    const job = c.old ? undefined : c.job;
    const body = JSON.parse(JSON.stringify(base.body)
      .replaceAll("rim_202702_", `rim_${month}_`)
      .replaceAll("2027-02", `2027-${month.slice(4)}`));
    await put(r, "content-calendar", job, period, { body });
    for (const name of ["design-deliverable", "copy-deliverable"]) {
      await put(r, name, job, period, { key: keyFor(c.m) });
    }
  }
  for (const [n, c] of cells.entries()) {
    await exported(r, { key: keyFor(c.m), n: n + 1,
      ...(c.own ? { piece: c.job } : {}),
      work: c.work === "job" ? c.job : c.work === "period"
        ? MONTHS[c.m]![1] : undefined }, `f${c.k}-${c.m}.jpg`);
  }
  return r;
}

const fileOf = (post: any) => (post.media ?? []).map((x: string) =>
  x.split("/").pop()).join();

async function judged(r: R, cells: Cell[]) {
  const make = async () => marketingMakePosts(S(r) as never, r.client);
  const first = await make();
  await make();
  const posts = ((await S(r).list(r.client, "post")) as any).records
    .map((x: any) => x.record);
  const used = posts.map(fileOf).filter(Boolean);
  expect(new Set(used).size, "never twice").toBe(used.length);
  for (const o of first as any[]) {
    if (!o.post || !fileOf(o.post)) continue;
    const m = MONTHS.findIndex(([month]) => o.slot.includes(month));
    const of = cells.find((c) => fileOf(o.post) === `f${c.k}-${c.m}.jpg`)!;
    expect(of.m, "its own month's file").toBe(m);
    expect(o.post.jobNumber, "its own order's file")
      .toBe(of.old ? undefined : of.job);
  }
  const alarms = await rows(r, "");
  const subjects = alarms.map((a: any) => String(a.subject));
  const calendars = ((await S(r).list(r.client, "document", (d) =>
    d.envelope.artifact === "content-calendar")) as any).records
    .map((x: any) => x.record);
  for (const c of cells) {
    if (used.includes(`f${c.k}-${c.m}.jpg`)) continue;
    const cal = calendars.find((d: any) => d.period === MONTHS[c.m]![1]
      && d.jobNumber === (c.old ? undefined : c.job));
    const slot = cal.body.postSlots.find((s: any) => s.id === idOf(c.m));
    const id = await marketingPostIdFor(S(r), r.client, cal, slot);
    const asked = subjects.includes(`export ${id}`)
      || subjects.includes(`order signed ${keyFor(c.m)}`)
      || subjects.includes(`order ${id}`)
      || alarms.some((a: any) => a.subject.startsWith("order export ")
        && (c.old || a.figures.includes(c.job)));
    expect(asked, `f${c.k}-${c.m} waits with a row`).toBe(true);
  }
  return { posted: used.length, waited: cells.length - used.length };
}

/** The faults found, kept by the seed's own cells. */
const FOUND: Record<string, Cell[]> = {
  "a jobless task's export for a job's calendar": [{ k: 1, m: 0,
    job: "C-0001-J001", old: false, work: "period", own: false }],
  "a job's export for a jobless calendar": [{ k: 1, m: 0,
    job: "C-0001-J001", old: true, work: "job", own: false }],
  "main's export of a second order": [
    { k: 1, m: 0, job: "C-0001-J001", old: false, work: "job", own: false },
    { k: 2, m: 1, job: "C-0001-J002", old: false, work: "none",
      own: false }],
  "two orders of one month": [
    { k: 1, m: 0, job: "C-0001-J001", old: false, work: "job", own: false },
    { k: 2, m: 0, job: "C-0001-J002", old: false, work: "none",
      own: false }],
};

describe("random orders of one client", () => {
  for (const [name, cells] of Object.entries(FOUND)) {
    it(`keeps: ${name}`, async () => {
      await judged(await filed(2, cells), cells);
    });
  }

  // 20 in the suite; ORDER_SEEDS=200 for the whole run
  const many = Number(process.env.ORDER_SEEDS ?? 20);
  it(`holds over ${many} seeds`, async () => {
    let posted = 0, waited = 0, months = 0;
    const bad: string[] = [];
    const only = process.env.SEEDS?.split(",").map(Number);
    for (const seed of only ?? Array.from({ length: many }, (_, i) => i + 1)) {
      const { orders, cells } = cellsOf(seed);
      months += cells.length;
      try {
        const got = await judged(await filed(orders, cells), cells);
        posted += got.posted;
        waited += got.waited;
      } catch (e) {
        bad.push(`${seed}: ${(e as Error).message.split("\n")[0]} `
          + JSON.stringify(cells));
      }
    }
    console.log(`order-months ${months} posted ${posted} waited ${waited} `
      + `failed seeds ${bad.length}`);
    for (const b of bad) console.log(b);
    expect(bad.slice(0, 5)).toEqual([]);
  }, 900000);
});

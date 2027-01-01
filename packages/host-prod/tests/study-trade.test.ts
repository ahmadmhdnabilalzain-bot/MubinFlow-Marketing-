// The rivals' study finds the client's field in their own words on
// record, and never guesses it from the wide sector alone.
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { MARKETING_SECTORS } from "@payroll/contract";
import { marketingFixture } from "@payroll/marketing/marketing";
import { runJobs } from "@payroll/marketing-worker-service";
import { serviceJobs, wiringOf } from "../src";
import { jobsEnv } from "../src/runner-steps";
import { pgRecords } from "../src/kv";
import { finishItem, listQueue } from "../src/team-queue";
import { CLIENT, ENV, freshDb, hand, host } from "./kit";

const TRUE: Record<string, [string, string]> = {
  automotive: ["We rent cars by the day and month", "rental"],
  "beauty-salons": ["Ladies hair salon and nails", "salon-women"],
  construction: ["Fit-out and building contracting", "contracting"],
  consultancy: ["Management consultancy for firms", "consultancy"],
  consumer: ["We sell mobile phones and electronics", "electronics"],
  education: ["A nursery for children aged one to four", "nursery"],
  events: ["We plan weddings and corporate events", "wedding-venue"],
  "fashion-jewellery": ["Gold jewellery and watches", "jewellery"],
  finance: ["Accounting, bookkeeping and VAT filing", "audit-tax"],
  "fitness-wellness": ["A gym with personal training",
    "personal-training"],
  "food-drink": ["A bakery: bread and pastry", "bakery"],
  hardware: ["Building materials and hardware tools", "hardware"],
  health: ["A dental clinic", "dental"],
  "home-services": ["Home cleaning and maid services", "cleaning"],
  "hotels-hospitality": ["A hotel with furnished apartments", "hotel"],
  industrial: ["We manufacture industrial packaging", "manufacturing"],
  "interiors-architecture": ["Interior design studio",
    "interior-design"],
  law: ["A law firm and legal consultants", "law"],
  logistics: ["Freight forwarding and courier delivery", "courier"],
  property: ["Real estate brokerage, villas for sale", "broker"],
  software: ["We build mobile apps and software", "software"],
  "travel-tourism": ["Travel agency, tours and holidays",
    "tour-operator"],
};
const VAGUE = "We help people with what they need";
const ROW = `${CLIENT}/stopped/rival-trade`;

type Order = { words?: string; where?: string; state?: string;
  start?: string; end?: string };

/** A client with a profile and, unless `none`, one order and its chat. */
async function world(sector: string, o: Order | "none" = {}) {
  vi.stubEnv("MF_JOBS_ROOT", mkdtempSync(path.join(tmpdir(), "jobs-")));
  const clock = hand(Date.UTC(2026, 11, 7, 9), 1);
  const h = await host(await freshDb(), { now: clock });
  const put = async (c: string, rec: object) => {
    const r = await h.ports.store.create(CLIENT, c as never, rec as never);
    expect(r, JSON.stringify(r)).toMatchObject({ ok: true });
  };
  await put("profile", { ...marketingFixture("client-profile"),
    client: CLIENT, sector });
  const at = h.time.iso();
  if (o !== "none") {
    await put("signup-order", { id: "o1", client: CLIENT,
      period: { start: o.start ?? "2026-12-01",
        end: o.end ?? "2026-12-30", days: 30 }, service: "website",
      lines: [{ kind: "service", description: "Site", quantity: 1,
        unitFils: 100, netFils: 100 }], netFils: 100, grossFils: 100,
      state: o.state ?? "paid", notices: [], createdAt: at,
      ...(o.state ? {} : { paidAt: at }) });
    const words = o.words ?? VAGUE;
    await put("intake-chat", { client: CLIENT, order: "o1",
      service: "website", status: "open", scenario: null, brief: {},
      floor: o.where ? { [o.where]: { value: words, at } } : {},
      ...(o.where ? {} : { sectorWords: words, sector: "food-drink",
        sectorNew: false }),
      ready: false, briefVersion: 0, study: null, startedAt: at,
      uploads: [], benchmarks: [], turns: [] });
  }
  const study = () => serviceJobs(h).refreshRivals(CLIENT,
    "2026-Q4") as Promise<any>;
  const records = pgRecords(h.db, h.time.iso);
  const rows = async () => (await listQueue(records))
    .filter((r) => r.id === ROW);
  const answer = (note: string) => finishItem(records, ROW,
    { id: "operator-a", name: "a" }, note, h.time.iso());
  return { h, clock, study, rows, answer, records };
}

describe("the rivals' study fixes the field from their own words", () => {
  it("has true words for every sector of the chat's list", () => {
    expect(Object.keys(TRUE).sort())
      .toEqual([...MARKETING_SECTORS].sort());
  });

  it.each(Object.entries(TRUE))("%s", async (sector, [words, leaf]) => {
    const w = await world(sector, { words });
    const r = await w.study();
    expect(r, JSON.stringify(r)).toMatchObject({ ok: true });
    expect(r.note).toContain(`${leaf} in dubai`);
    expect(await w.rows()).toHaveLength(0);
    await w.h.close();
  });

  it.each(["offer", "services", "licence"])("reads the %s line",
    async (where) => {
      const w = await world("food-drink", { where, words: "A bakery" });
      expect((await w.study()).note).toContain("bakery in dubai");
      await w.h.close();
    });

  it.each([["unpaid", { state: "awaiting-payment" }],
    ["ended", { start: "2026-10-01", end: "2026-10-30" }]])(
    "never counts an %s order", async (_, o) => {
      const w = await world("food-drink", { ...o, words: "A bakery" });
      expect(await w.study()).toMatchObject({ ok: false, code: "held" });
      await w.h.close();
    });

  it("never guesses from the wide sector alone", async () => {
    for (const sector of ["food-drink", "Food and beverage"]) {
      const w = await world(sector, "none");
      expect(await w.study()).toMatchObject({ ok: false, code: "held" });
      await w.h.close();
    }
  });

  it("files one row that names what to answer", async () => {
    const w = await world("food-drink", {});
    await w.study();
    w.clock.add(86_400_000);
    await w.study();
    const rows = await w.rows();
    expect(rows).toHaveLength(1);
    expect(rows[0]!.reasons.join(" ")).toMatch(/trade/);
    expect(rows[0]!.reasons.join(" ")).toMatch(/note/);
    await w.h.close();
  });

  it("studies once the row is answered, and next quarter too",
    async () => {
      const w = await world("food-drink", {});
      await w.study();
      expect(await w.answer("They run a bakery")).toEqual({ ok: true });
      expect((await w.study()).note).toContain("bakery in dubai");
      const later: any = await serviceJobs(w.h)
        .refreshRivals(CLIENT, "2027-Q1");
      expect(later.note).toContain("bakery in dubai");
      await w.h.close();
    });

  it("asks again where the answer names no field", async () => {
    const w = await world("food-drink", {});
    await w.study();
    await w.answer("Looked at it");
    w.clock.add(60_000);
    expect(await w.study()).toMatchObject({ ok: false, code: "held" });
    const [row] = await w.rows();
    expect(row!.state).toBe("open");
    expect(row!.reasons.join(" ")).toContain("Looked at it");
    await w.h.close();
  });

  it("goes on through the real job loop once answered", async () => {
    const w = await world("food-drink", {});
    const env = jobsEnv(w.h, await wiringOf(w.h, { ...ENV }), "w");
    const ran = async () => (await runJobs(env, CLIENT, w.h.time.iso()))
      .find((j) => j.job === "rival-study");
    w.clock.add(86_400_000);
    expect((await ran())?.state).toBe("held");
    await w.answer("A bakery");
    w.clock.add(60_000);
    expect((await ran())?.state).toBe("done");
    await w.h.close();
  });
});

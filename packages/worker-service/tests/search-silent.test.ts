// A seat that gives no answer on a search order is no failed try: nothing
// is counted, the order's clock asks again for as long as it is open, one
// matter stands with the team, and the answer takes the order on.
import { marketingMemoryStore } from "@payroll/marketing/marketing";
import { describe, expect, it, vi } from "vitest";
import { keptFolder } from "../src/kept-folder";
import { finishItem, listQueue } from "../../host-prod/src/team-queue";
import { queuedMessages } from "../src/client-messages";
import { delayFollow } from "../src/delay-lines";
import { JOBS } from "../src/jobs-table";
import { memoryRecords } from "../src/records";
import {
  recordClientAct, recordClientStep, searchJobs, startSearchOrder,
  type SearchJobPorts,
} from "../src/search-jobs";
import type { SearchOrder } from "../src/search-order";
import { gateApprover } from "../src/search-adapters";
import { SERVICE_DEFAULTS } from "../src/settings";
import type { JobPorts } from "../src/types";
import { sending } from "./sender-kit";

const DAY = 86_400_000, MIN = 60_000, START = Date.UTC(2026, 11, 20, 8);
const MONTH = Date.UTC(2027, 0, 20, 8) - START;
const none = () => Object.assign(new Error("no line"), { noAnswer: true });
const rules = { seat: "performance-lead" };
const ev = [{ url: "https://client.example/" }];

/** The order's world with one seat silent until `back` (ms from start). */
function rig(seat: "approve" | "report", back: number,
  fault: () => Error = none) {
  let now = START;
  // the month report is asked only once its month is over
  const lead = seat === "report" ? MONTH : 0;
  const asked: number[] = [];
  const gate = gateApprover();
  const speak = () => {
    asked.push(now - START);
    if (now - START < lead + back) throw fault();
  };
  const records = sending(memoryRecords());
  const ports: SearchJobPorts = { rules,
    seen: async (_o: unknown, work: string) =>
      ({ brief: "b", client: "c", work }),
    audit: async (s) => (s === "audit-onpage" ? [{ id: "title-missing",
      level: "high", owner: "seo-specialist", count: 1, evidence: ev }]
      : []),
    approve: async (set, senior) => {
      if (seat === "approve") speak();
      return gate(set, senior);
    },
    report: async () => {
      if (seat === "report") speak();
      return "The month in words.";
    },
    store: async () => undefined,
    storeZip: async () => "zips/c1/pack.zip" };
  const e = { records, settings: SERVICE_DEFAULTS, owner: "t",
    ports: { searchOrders: ports } as unknown as JobPorts,
    host: { run: {}, ports: { notify: { put: async () => ({ ok: true }) },
      store: marketingMemoryStore() } } } as never;
  const job = JOBS.find((j) => j.id === "search-order")!;
  const order = async () => (await records.get<SearchOrder>("search-order",
    "c1/S1"))!;
  const tick = async (ms: number) => {
    now = START + ms;
    const at = new Date(now).toISOString();
    await searchJobs(e, job, "c1", at);
    // the service follows the delay lines at each of its ticks
    await delayFollow(e, "c1", at);
    if ((await order()).shownAt && !(await order()).done.includes(
      "client-approval")) {
      await recordClientAct(e, "c1", "S1", at, { kind: "approve" });
    }
  };
  const begin = async () => {
    await startSearchOrder(records, "c1", "S1", "https://x.example/", true,
      undefined, ["en"]);
    for (const [s, p] of [["brief"], ["readback", "yes"],
      ["payment", "evt"]] as const) {
      await recordClientStep(records, "c1", "S1", s, p);
    }
  };
  /** Ticks from `from` to `to`, counted from the report's month end
   * where the report is the silent seat (the hand-over runs first). */
  const run = async (from: number, to: number, every = 60 * MIN) => {
    // one tick shows the set and takes the yes, the next hands over
    for (let i = 0; lead && i < 2; i += 1) {
      if (!(await order()).done.includes("handover")) await tick(0);
    }
    for (let t = from; t <= to; t += every) await tick(lead + t);
  };
  return { asked, begin, run, order, records, ports, lead };
}
const open = async (r: ReturnType<typeof rig>) =>
  (await listQueue(r.records)).filter((i) => i.state === "open");

describe("a silent seat on a search order", () => {
  for (const [seat, days] of [["approve", 5], ["approve", 10],
    ["approve", 30], ["report", 30]] as const) {
    it(`${seat} silent ${days} days, nobody acting: done`, async () => {
      const r = rig(seat, days * DAY);
      await r.begin();
      await r.run(0, (days + 2) * DAY);
      // and once its month is over, the report is filed too
      if (!r.lead) {
        const due = Date.parse((await r.order()).handedAt!) - START + MONTH;
        await r.run(due + DAY, due + DAY);
      }
      const o = await r.order();
      expect(o.done).toContain("handover");
      expect(o.done).toContain("monthly-report");
      expect(o.stuck).toBeUndefined();
      expect(await open(r)).toEqual([]);
    });
  }

  it("is asked at once, then 10 min, 1 h, 6 h, then every 6 h",
    async () => {
      const r = rig("approve", 40 * DAY);
      await r.begin();
      await r.run(0, DAY, MIN);
      expect(r.asked.map((ms) => ms / MIN)).toEqual(
        [0, 10, 60, 360, 720, 1080, 1440]);
      const o = await r.order();
      expect(o.attempts["approval"]).toBeUndefined();
      expect(await open(r)).toHaveLength(1);
    });

  it("a month report nobody answers waits the same way", async () => {
    const r = rig("report", 40 * DAY);
    await r.begin();
    await r.run(0, DAY + MIN, MIN);
    expect(r.asked.map((ms) => (ms - r.asked[0]!) / MIN)).toEqual(
      [0, 10, 60, 360, 720, 1080, 1440]);
    expect(await open(r)).toHaveLength(1);
    const late = (await queuedMessages(r.records, "c1")).filter((m) =>
      m.key.includes("delay/search"));
    expect(late).toHaveLength(1);
  });

  it("a person who marks the matter done has the seat asked at once",
    async () => {
      const r = rig("report", 40 * DAY);
      await r.begin();
      await r.run(0, 2 * 60 * MIN, MIN);
      const before = r.asked.length;
      const [item] = await open(r);
      await finishItem(r.records, item!.id, { id: "amal", name: "Amal" },
        "go on", new Date(START + r.lead + 121 * MIN).toISOString());
      await r.run(130 * MIN, 130 * MIN);
      expect(r.asked.length).toBe(before + 1);
    });

  it("the door holding the ask for later is no try either", async () => {
    // after two silent asks the model door says so in place of asking
    const later = () => Object.assign(new Error("This answer is held and "
      + "is asked again later."), { held: { matter: "paid:x" } });
    const r = rig("report", 30 * DAY, later);
    await r.begin();
    await r.run(0, 32 * DAY);
    const o = await r.order();
    expect(o.done).toContain("monthly-report");
    expect(o.stuck).toBeUndefined();
  });

  it("an approval the talk has stopped calling is not counted either",
    async () => {
      // two asks with no answer, then the door holds the ask for later
      let n = 0;
      const door = () => (n++ < 2 ? none() : Object.assign(new Error(
        "This answer is held."), { held: { matter: "paid:x" } }));
      const r = rig("approve", 10 * DAY, door);
      await r.begin();
      await r.run(0, 5 * DAY);
      expect((await r.order()).stuck).toBeUndefined();
      expect((await r.order()).attempts["approval"]).toBeUndefined();
      await r.run(5 * DAY, 12 * DAY);
      expect((await r.order()).done).toContain("handover");
    });

  it("a clock that ran late makes up no missed asking", async () => {
    let n = 0;
    const door = () => (n++ < 2 ? none() : Object.assign(new Error(
      "This answer is held."), { held: { matter: "paid:x" } }));
    const r = rig("approve", 10 * DAY, door);
    await r.begin();
    // three runs an hour apart, then nothing until the next day
    for (let day = 0; day < 13; day += 1) {
      await r.run(day * DAY, day * DAY + 120 * MIN);
      expect((await r.order()).stuck, `day ${day}`).toBeUndefined();
    }
    expect((await r.order()).done).toContain("handover");
    expect((await r.order()).attempts["approval"]).toBeUndefined();
  });

  it("a report short of its answer check stands as one row", async () => {
    const r = rig("report", 0);
    r.ports.facts = async () => ({ searchConsole: { state:
      "not-connected" }, answers: { state: "failed", why: "broken" } });
    await r.begin();
    await r.run(0, 2 * DAY);
    const o = await r.order();
    expect(o.done).toContain("monthly-report");
    expect(o.log.join(" ")).toContain("check could not be made");
    expect(await open(r)).toHaveLength(1);
  });

  it("a refused key or credit is the team's item at once", async () => {
    const r = rig("report", 40 * DAY, () => Object.assign(
      new Error("credit balance is too low"), { account: true }));
    await r.begin();
    await r.run(0, 30 * MIN, MIN);
    expect(r.asked).toHaveLength(1);
    const o = await r.order();
    expect(o.stuck).toContain("credit balance");
    expect(o.attempts["monthly-report"]).toBeUndefined();
    expect(await open(r)).toHaveLength(1);
  });

  it("with no zip folder set, the hand-over ends in one row naming it",
    async () => {
      vi.stubEnv("MARKETING_ZIPS_DIR", "");
      const r = rig("approve", 0);
      r.ports.storeZip = async () => keptFolder("MARKETING_ZIPS_DIR");
      await r.begin();
      await r.run(0, 2 * DAY);
      expect((await r.order()).done).not.toContain("handover");
      const items = await open(r);
      expect(items).toHaveLength(1);
      expect(JSON.stringify(items[0])).toContain("MARKETING_ZIPS_DIR");
      vi.unstubAllEnvs();
    });

  it("a real fault is still three tries and one matter", async () => {
    const r = rig("report", 40 * DAY, () => new Error("not a verdict"));
    await r.begin();
    await r.run(0, 30 * MIN, MIN);
    expect(r.asked).toHaveLength(3);
    expect((await r.order()).stuck).toContain("not a verdict");
    expect(await open(r)).toHaveLength(1);
  });
});

// 4ts: the host's writer drafts, files nothing and throws `held`
describe("a held draft on a search order", () => {
  it("costs no try, and one team row says it is held", async () => {
    const r = rig("approve", 40 * DAY, () => Object.assign(new Error(
      "review held (4ts): the draft is not final"),
    { held: true, heldDraft: true }));
    await r.begin();
    await r.run(0, 3 * DAY, 60 * MIN);
    const o = await r.order();
    expect(o.attempts["approval"]).toBeUndefined();
    expect(o.stuck).toBeUndefined();
    const rows = await open(r);
    expect(rows).toHaveLength(1);
    expect(JSON.stringify(rows[0])).toContain("is held");
  });
});

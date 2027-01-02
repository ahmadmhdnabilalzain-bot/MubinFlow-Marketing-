// One made-up client with two running social orders and one paid ads
// order, through the real step loop and tools with scripted seats: two
// months, from calendar to post. ORDER_JOURNEY_OUT=<file> keeps the run.
import { writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { marketingPeriodFrom } from "@payroll/contract";
import { marketingApplyMove } from "@payroll/engine/marketing";
import {
  marketingFlagger, marketingMakePosts, marketingOrchestrator,
  marketingScriptedClassifier,
} from "../../../src/marketing";
import { fakeMedia, fakeViewer } from "../media-fake";
import { CLIENT, m2aRig, scriptOf } from "./m2a-kit";
import { paidOrder } from "./paid-kit";
import { marketingToolHost } from "./pointed-host";
import { exported } from "./two-orders-kit";
import { calendarBody, put } from "./w1-kit";

const SHOWN = ["content-calendar", "creative-brief", "copy-deliverable",
  "design-deliverable", "paid-media-plan", "creative-direction",
  "budget-allocation", "video-brief", "production-plan"];
// set-up documents: of the client, not of one order
const CLIENTS = ["creative-direction", "budget-allocation"];
const MONTHS = [
  { start: "2026-12-01", days: 31, month: "2026-12",
    social: ["C-0001-J001", "C-0001-J002"], ads: "C-0001-J003" },
  { start: "2027-01-01", days: 31, month: "2027-01",
    social: ["C-0001-J004", "C-0001-J005"], ads: "C-0001-J006" }];
type Month = typeof MONTHS[number];
const tag = (job: string) => job.slice(-4).toLowerCase();
const log: string[] = [];
const say = (line: string) => { log.push(line); };

/** The scripted seat's submission: a calendar of two picture slots, its
 * ids the order's own, as a seat told of a taken id files them. One slot
 * a month is a film. */
function script(t: any) {
  const s: any = scriptOf(t);
  const m = MONTHS.find((x) => t.period?.startsWith(x.start)) ?? MONTHS[0]!;
  const n = Math.max(0, m.social.indexOf(t.jobNumber ?? ""));
  for (const c of s.calls) {
    const d = c.input?.document;
    if (d?.envelope?.artifact !== "content-calendar") continue;
    const body = calendarBody();
    body["postContent"] = body["postContent"].map((r: object, i: number) =>
      ({ ...r, contentType: i === 1 ? "reel" : "static" }));
    d.body = body;
  }
  // campaign names are taken once: the later order files its own
  const later = m === MONTHS[0] ? "$1" : "$1-2";
  return JSON.parse(JSON.stringify(s)
    .replace(/(sah_dxb_lgn_[a-z0-9_-]+)/g, later)
    .replaceAll("2026-12-2", `${m.month}-2`)
    .replaceAll('"month":"2026-12"', `"month":"${m.month}"`)
    .replace(/(rim[-_])202612([-_])0/g,
      `$1${m.month.replace("-", "")}$2${n}`));
}

/** `mute`: this order's video brief is never filed. */
async function rig(mute?: string) {
  const r = await m2aRig({ paid: false, script: (t: any) =>
    t.artifact === "video-brief" && t.jobNumber === mute
      ? { calls: [] } : script(t) });
  const sw: any = await r.ports.store.get(CLIENT, "switch", CLIENT);
  await r.ports.store.replace(CLIENT, "switch", { ...sw.record,
    planApproved: true, pauses: [], level: 1, review: "on" }, sw.version);
  for (const a of ["marketing-strategy", "content-pillars",
    "research-dossier", "brand-guidelines", "arabic-brand-sheet",
    "measurement-plan", "budget-allocation", "creative-direction"]) {
    await put(r, a, "signed-off");
  }
  const media = fakeMedia(r.ports.files);
  const ports = { ...r.ports, media: media.media,
    viewer: fakeViewer({ deaf: true }) };
  const base = marketingToolHost(ports, marketingFlagger({ ...ports,
    classifier: marketingScriptedClassifier(() => undefined) }), {});
  const tools = { ...base, forRun: (run: any) => {
    const host: any = base.forRun(run);
    return Object.assign(Object.create(host), { call: async (name: string,
      input: unknown) => {
      const a = await host.call(name, input);
      if (!a.ok) {
        say(`  refused (${run.task.jobNumber ?? "-"}) ${name}: ${
          String(a.message).slice(0, 200)}`);
      }
      return a;
    } });
  } } as typeof base;
  const orch = marketingOrchestrator(ports, { run:
    r.host.capabilities.run, tools, meter: r.meter }, { order: (steps) =>
    steps.filter((x) => SHOWN.includes(x.artifact)) });
  return { ...r, ports, orch };
}
type Rig = Awaited<ReturnType<typeof rig>>;

async function pay(r: Rig, m: Month) {
  const orders = [...m.social.map((job) => [job, "organic-social"]),
    [m.ads, "paid-social"]] as const;
  for (const [job, service] of orders) {
    const n = Number(job!.slice(-3));
    await paidOrder(r as never, { id: `order-${n}`, service: service!,
      start: m.start, days: m.days,
      ...(service === "paid-social" ? { adAed: 1000 } : {}) });
    await r.ports.store.create(CLIENT, "job", { client: CLIENT, number:
      job, n, kind: "website", title: service, order: `order-${n}`,
      openedBy: { kind: "system", id: "journey" },
      openedAt: `${m.start}T00:00:00Z` } as never);
    say(`paid: order-${n} ${service} -> ${job}`);
  }
}

const docs = async (r: Rig, f: (d: any) => boolean = () => true) =>
  ((await r.ports.store.list(CLIENT, "document", f)) as any).records;

/** The client's yes on what waits for it. */
async function approve(r: Rig, s: any) {
  for (const g of await docs(r, (d) => d.envelope.artifact === s.artifact
    && d.envelope.version === s.version && d.key === s.key)) {
    const m = marketingApplyMove(g.record.envelope, { kind:
      "client-approve", name: "Faisal", role: "Owner", date: "2026-12-06",
      proof: "screen" }, { today: "2026-12-06", major: false,
      newerSignedOff: false });
    if (m.ok) {
      await r.ports.store.replace(CLIENT, "document",
        { ...g.record, envelope: m.envelope }, g.version);
    }
  }
}

async function walk(r: Rig, period: string) {
  for (let i = 0; i < 20; i += 1) {
    const w = await r.orch.runClient({ client: CLIENT, period });
    if (!w.ok) throw new Error(w.message);
    for (const x of w.walk.stopped) say(`  stopped: ${x.why}`);
    const ask = w.walk.waiting.filter((s) => s.kind === "client-approve");
    for (const s of ask) await approve(r, s);
    if (w.walk.ran.length === 0) break;
  }
}

/** The designer's export of each signed picture, as the finishing tool
 * records it, then the posts. */
async function post(r: Rig, m: Month) {
  const signed = await docs(r, (d) => d.envelope.artifact
    === "design-deliverable" && ["signed-off", "released"].includes(
    d.envelope.status) && d.key?.includes(m.month.replace("-", "")));
  let n = 0;
  for (const { record: d } of signed) {
    await exported(r as never, { piece: d.jobNumber, key: d.key,
      work: d.jobNumber, docVersion: d.envelope.version, n: n += 1 },
    `${tag(d.jobNumber)}x${d.key.slice(-3)}.jpg`);
  }
  await marketingMakePosts(r.ports.store as never, CLIENT);
}

async function months(r: Rig) {
  for (const m of MONTHS) {
    const period = marketingPeriodFrom(m.start, m.days)!;
    const key = `${period.start}-${period.days}d`;
    say(`== ${key}`);
    r.host.test.clock.set(`${m.month}-06T09:00:00.000Z`);
    // the client enters each month's budget, as it does in the app
    const got: any = await r.ports.store.get(CLIENT, "period-budget",
      "2026-12-01-31d");
    if (m !== MONTHS[0]) {
      const made = await r.ports.store.create(CLIENT, "period-budget",
        { ...got.record, period: key });
      expect(made.ok).toBe(true);
    }
    await pay(r, m);
    await walk(r, key);
    await post(r, m);
  }
}
const listed = async (r: Rig, kind: "task" | "post" | "alarm") =>
  ((await r.ports.store.list(CLIENT, kind)) as any).records
    .map((x: any) => x.record);

/** The slots the calendars make films. */
const filmsOf = (all: any[]) => new Set(all.filter((d) =>
  d.envelope.artifact === "content-calendar").flatMap((d) =>
  d.body.postContent.filter((p: any) => p.contentType === "reel")
    .map((p: any) => p.id.replaceAll("_", "-"))));

/** The brief each production plan was built from is its own order's: a
 * video's rests on the video brief, a still's on the creative brief. */
async function plansAreOwn(r: Rig) {
  const all = (await docs(r)).map((x: any) => x.record);
  const films = filmsOf(all);
  const plans = (await listed(r, "task")).filter((t: any) =>
    t.artifact === "production-plan" && t.step === "start");
  for (const t of plans) {
    const kind = films.has(t.key) ? "video-brief" : "creative-brief";
    const used = t.builtFrom.find((b: any) => b.artifact === kind);
    expect(used, `plan of ${t.jobNumber} has a ${kind}`).toBeDefined();
    expect(all.filter((d: any) => d.envelope.artifact === kind
      && d.key === t.key && d.envelope.version === used.version)
      .map((d: any) => d.jobNumber)).toEqual([t.jobNumber]);
  }
  return new Set(plans.filter((t: any) => films.has(t.key))
    .map((t: any) => t.jobNumber));
}

describe("two running orders of one service and one of another", () => {
  it("go from paid to posted, each with its own, for two months",
    async () => {
      const r = await rig();
      await months(r);
      const all = (await docs(r, (d) => SHOWN.includes(
        d.envelope.artifact))).map((x: any) => x.record);
      for (const d of all) {
        say(`document ${d.jobNumber ?? "-"} ${d.envelope.artifact} v${
          d.envelope.version} ${d.key ?? ""} ${d.envelope.status}`);
      }
      const posts = ((await r.ports.store.list(CLIENT, "post")) as any)
        .records.map((x: any) => x.record);
      for (const p of posts) {
        say(`post ${p.jobNumber ?? "-"} ${p.id} ${p.platform} ${
          p.media.join()}`);
      }
      const tasks = ((await r.ports.store.list(CLIENT, "task")) as any)
        .records.map((x: any) => x.record);
      say(`tasks ${tasks.length}`);
      const rows = ((await r.ports.store.list(CLIENT, "alarm")) as any)
        .records.map((x: any) => x.record);
      for (const a of rows) say(`row ${a.subject}: ${a.figures}`);
      if (process.env["ORDER_JOURNEY_OUT"]) {
        writeFileSync(process.env["ORDER_JOURNEY_OUT"], log.map((l) =>
          l.match(/.{1,78}/g)!.join("\n  ")).join("\n") + "\n");
      }
      // each order's film goes from its own brief to its own plan
      expect([...await plansAreOwn(r)].sort()).toEqual(
        MONTHS.flatMap((m) => m.social));
      // every record of an order's work names that order
      expect(all.filter((d: any) => !d.jobNumber
        && !CLIENTS.includes(d.envelope.artifact))).toEqual([]);
      // a slot's work and its task name the order of the slot: ids
      // ...-0xx are the first order's of a month, ...-1xx the second's
      const owner = (key: string) => MONTHS.find((m) => key.includes(
        m.month.replace("-", "")))!.social[Number(key.at(-3))];
      for (const x of [...all, ...tasks].filter((x: any) => x.key
        ?.startsWith("rim"))) {
        expect(x.jobNumber, x.key).toBe(owner(x.key));
      }
      expect(new Set(posts.flatMap((p: any) => p.media)).size)
        .toBe(posts.length);
      for (const m of MONTHS) {
        for (const job of m.social) {
          const own = posts.filter((p: any) => p.jobNumber === job);
          expect(own.length, `posts of ${job}`).toBeGreaterThan(0);
          for (const p of own) {
            expect(p.media.every((f: string) => f.includes(tag(job))))
              .toBe(true);
          }
        }
        expect(all.some((d: any) => d.jobNumber === m.ads
          && d.envelope.artifact === "paid-media-plan"),
        `the paid plan of ${m.ads}`).toBe(true);
      }
    }, 240000);
});

describe("an order whose own video brief is not there yet", () => {
  it("waits for it: no plan from another order's", async () => {
    const mute = MONTHS[0]!.social[0]!;
    const r = await rig(mute);
    await months(r);
    const planned = await plansAreOwn(r);
    expect(planned.has(mute)).toBe(false);
    expect(planned.has(MONTHS[0]!.social[1]!)).toBe(true);
  }, 120_000);
});

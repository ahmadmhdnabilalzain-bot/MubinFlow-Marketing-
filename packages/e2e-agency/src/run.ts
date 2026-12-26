// The whole run: stage by stage, each one saying what it reached, how,
// and what it met. The order is the client's: intake, onboarding,
// strategy, calendar, post, post-production, approval, publishing,
// report.
import { drive, type Pilot } from "@payroll/marketing-pilot";
import { decisionsOf } from "./decisions";
import { completeList } from "../../signup/tests/list-kit";
import { read } from "@payroll/marketing-web-read";
import { memoryRecords } from "@payroll/marketing-worker-service";
import { reviewArabic } from "./arabic";
import {
  CLIENT, NAME_AR, NAME_EN, PEOPLE, serveSite,
} from "./client";
import {
  documents, driveAll, has, open, SLOT_KEY, type Ctx,
} from "./chain";
import {
  blocked, gateDependencies, held, localAddress, makerTasks,
  reviewersOf,
} from "./evidence";
import {
  list, tick, worker,
} from "./later";
import { probesOf } from "./probes";
import type { Probed } from "./recorded";
import { Trace } from "./trace";

const OK = ["signed-off", "released"];
const REPORTS = ["social-report", "performance-report", "client-update",
  "client-report"];
const CLASS = "publish-post-made-after-calendar-release";

/** Reads the client's own page from 127.0.0.1 with the web reader. */
async function siteStage(c: Ctx) {
  const text = JSON.stringify(await read(c.site, { allowLocal: true }));
  c.trace.stage("site", text.includes(NAME_EN) && text.includes(NAME_AR),
    "alone", "the web reader read the page on 127.0.0.1 (allowLocal), "
    + "English and Arabic");
}

/** The stages the pilot's driver takes, judged on what it left. */
async function documentStages(c: Ctx) {
  const d = await documents(c.p);
  const t = c.trace;
  const intake = await c.p.ports.store.get(CLIENT, "intake", CLIENT);
  t.stage("intake", intake.ok, "driver", "details and notes kept");
  t.stage("onboarding", ["onboarding-pack", "client-brief",
    "access-checklist"].every((a) => has(d, a, OK)), "driver",
  "onboarding pack, client brief and access checklist released");
  const sw = await c.p.ports.store.get(CLIENT, "switch", CLIENT);
  t.stage("strategy", has(d, "marketing-strategy", OK) && sw.ok
    && sw.record.planApproved === true, "driver", "strategy released, "
    + "plan approved, tier chosen");
  t.stage("calendar", has(d, "content-calendar", ["released"]), "driver",
    "the calendar of two slots released");
  const piece = (k: string) => ["copy-deliverable", "design-deliverable"]
    .every((a) => has(d, a, ["released"], k));
  // A design piece is not put to the client before the floor of the
  // whole list passes (LEDGER 4ss), and judging is on hold (4ts): the
  // run must say so for each piece, never stall without a word.
  const held = await heldByFloor(c);
  const settled = (k: string) => piece(k) || (has(d, "copy-deliverable",
    ["released"], k) && has(d, "design-deliverable", ["signed-off"], k)
    && held.includes(k));
  t.stage("post", settled(SLOT_KEY) && settled("nuq-202612-002"), "driver",
    `copy of both pieces released; design held by the floor: ${
      held.join(", ") || "none"}`);
}

/** The pieces the floor of the list holds back from the client, as the
 * pilot reports them: the decision on file is refused with that line. */
async function heldByFloor(c: Ctx) {
  const stop = await drive(c.p, decisionsOf(c.decisions),
    { untilPerson: true });
  return stop.lines.flatMap((l) => {
    const m = new RegExp("design-deliverable-1-(\\S+)\" on file cannot go "
      + "in now: [^]*?has no passing verdict").exec(l);
    return m?.[1] ? [m[1]] : [];
  });
}

/** The pieces' files, which the designer's own export made, and the
 * post the host's service makes of them. */
async function productionStages(c: Ctx) {
  const media = await c.p.ports.store.list(CLIENT, "media-job");
  const exported = await exports(c);
  const recs = memoryRecords();
  const made = await tick(c, recs);
  c.trace.stage("post-production", exported.length === 2, "host",
    "the designer's export made the pictures, one act each");
  c.trace.stage("post-made", made.posts.length === 2, "host", "the "
    + "service made two posts and two held actions from the files");
  return { exported, made, recs,
    mediaJobs: media.ok ? media.records.length : -1 };
}

/** The picture-export acts the designer's calls recorded. */
async function exports(c: Ctx) {
  const l = await c.p.ports.store.list(CLIENT, "finishing-act" as never);
  return !l.ok ? [] : l.records.map((r) => r.record as Record<string,
    any>).filter((a) => a.act === "export-picture"
    && a.outcome === "done");
}

/** The client's release of the held posts, then the worker. */
async function publishStages(c: Ctx) {
  const t = c.trace;
  c.decisions = [...c.decisions, { kind: "release", id: "release-posts",
    by: "owner", at: new Date().toISOString(), action: CLASS } as never];
  await driveAll(c);
  const person = (await list(c, "action")).filter((a) =>
    a.allowedBy?.by === "person");
  t.stage("approval", person.length === 2, "driver",
    "the client released both held posts through the queue");
  c.clock.hours(4.5);
  const first = await worker(c).runDue({});
  const second = await worker(c).runDue({});
  const posts = await list(c, "post");
  t.stage("publish", posts.filter((p) => p.state === "public").length
    === 2, "host", "both posts public on the demonstration Instagram "
    + "within the limit its capabilities state");
  return { first, second, posts };
}

/** The first report: the service writes the log, then a walk. */
async function reportStage(c: Ctx) {
  const before = await held(c, REPORTS);
  await tick(c);
  await driveAll(c);
  const after = await held(c, REPORTS);
  c.trace.stage("report", after.length > 0, "driver", `reports made: ${
    after.join(", ")} (before the log was put in: ${
    before.join(", ") || "none"})`);
  return { before, after };
}

/** The report's own actions, due a day on: does the worker send? */
async function sendStage(c: Ctx) {
  c.clock.hours(30);
  const due = await worker(c).runDue({});
  const acts = (await list(c, "action")).filter((a) =>
    a.payload?.type === "report");
  const inbox = await c.p.ports.notify.list(CLIENT, { kind: "user",
    userId: PEOPLE.owner.userId, role: PEOPLE.owner.role });
  const items = inbox.ok ? inbox.items.map((i) => i.kind) : [];
  c.trace.stage("report-sent", items.includes("to-read"), "host",
    `the owner's inbox holds ${items.filter((i) => i === "to-read")
      .length} to-read items; the worker's report actions: ${acts.map(
      (a) => `${a.classId} ${a.state}`).join(", ")}`);
  return { due, acts, items };
}

export type Evidence = Awaited<ReturnType<typeof run>>;

export async function run() {
  const site = await serveSite();
  const heard: Probed[] = [];
  const box: { p?: Pilot } = {};
  const o = await open(probesOf(site.url, () => box.p?.ports.files,
    heard), heard);
  box.p = o.p;
  const c: Ctx = { p: o.p, trace: new Trace(), site: site.url,
    decisions: [], heard, clock: o.clock };
  try {
    // the client has answered every line a plan approval asks (5dp)
    for (const service of ["organic-social", "paid-social"]) {
      await completeList(c.p.ports.store, CLIENT, "e2e-o1", service);
    }
    await siteStage(c);
    await driveAll(c);
    await documentStages(c);
    const local = await localAddress(c);
    const prod = await productionStages(c);
    const out = await publishStages(c);
    const arabic = await reviewArabic();
    c.trace.stage("arabic-review", arabic.status === "passed", "alone",
      `the reader panel said ${arabic.status} of the post's Arabic`);
    const reports = await reportStage(c);
    const sent = await sendStage(c);
    return { c, local, ...prod, ...out, arabic, reports, sent,
      gates: gateDependencies(), blocked: await blocked(c),
      makers: await makerTasks(c),
      reviewers: await reviewersOf(c, "nuq-202612-002"),
      actions: await list(c, "action"), docs: await documents(c.p),
      jobs: await prod.recs.list("job-state"), heard,
      said: (id: string) => heard.find((x) => x.id === id)?.text ?? "" };
  } finally {
    await o.p.close();
    await site.close();
  }
}

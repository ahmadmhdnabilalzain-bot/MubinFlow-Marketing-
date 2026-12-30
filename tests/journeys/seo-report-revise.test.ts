// The search order after the preview (LEDGER 4sy, 5di, 4rz): the
// client asks for a revision, the set is written again and judged
// again, the client approves, the hand-over and the monthly report
// follow, and the next month's order (the sprint cadence) brings the
// next report. The production door end to end: sign-up, chat hand-over,
// a signed payment, the real audits of a small public site on this
// machine, the jobs table. The one stand-in is the model's recorded
// answer at the seat boundary (4sm); nothing is judged good (4tr).
import { mkdtempSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  machinesOf, orderStarter, searchWiring, type Ask,
} from "../../packages/host-prod/src";
import { jobsEnv } from "../../packages/host-prod/src/runner-steps";
import { pgRecords } from "../../packages/host-prod/src/kv";
import { marketingChatKey } from "../../packages/contract/src";
import {
  queuedMessages, runJobs,
} from "../../packages/worker-service/src";
import {
  recordClientAct, recordClientStep as recordSearchStep, startSearchOrder,
}
  from "../../packages/worker-service/src/search-jobs";
import type { SearchOrder }
  from "../../packages/worker-service/src/search-order";
import { chatAct, noChatReviewer }
  from "../../apps/web/src/server/chat-run";
import { startSearchFromChat }
  from "../../apps/web/src/server/search-start";
import { Trail } from "./kit";
import { signedPaid } from "./kit";
import {
<<<<<<< HEAD
  answerList, confirmBrief, fillSearchForm, payAndStart, SECRET, signUp,
  world, type World,
||||||| merged common ancestors
  confirmBrief, payAndStart, SECRET, signUp, world, type World,
=======
  payAndStart, SECRET, signUp, world, type World,
>>>>>>> origin/claude/w-fourth-join
} from "./world";
import { saidYes } from "./signed-intake";

// the pack zip is kept where the client can download it
process.env["MARKETING_ZIPS_DIR"] = mkdtempSync(path.join(
  tmpdir(), "seo-zips-"));

const RULES = { seat: "performance-lead", escalateTo: "creative-director" };
const REPORT = "Month report. تقرير الشهر.";

const say = (l: string) => {
  if (process.env["MF_PROOF"] === "1") console.log(`[proof] ${l}`);
};

/** A small public site on this machine, read with real HTTP. */
async function localSite() {
  const page = (t: string) => `<!doctype html><html><head>${t}</head>`
    + "<body><h1>Demo Bakery</h1><p>Fresh bread in Dubai.</p>"
    + '<a href="/about">About</a></body></html>';
  const server = createServer((req, res) => {
    if (req.url === "/robots.txt") {
      res.setHeader("content-type", "text/plain");
      return void res.end("User-agent: *\nDisallow:\n");
    }
    res.setHeader("content-type", "text/html");
    res.end(req.url === "/about" ? page("")
      : page("<title>Demo Bakery</title>"));
  });
  await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
  const port = (server.address() as { port: number }).port;
  return { url: `http://127.0.0.1:${port}/`, close: () => server.close() };
}

/** The recorded model answers, counted by seat (4sm). */
const recorded = () => {
  const calls: string[] = [];
  const ask: Ask = async (a) => {
    calls.push(a.role);
    return a.role === "marketing-analyst" ? REPORT
      : JSON.stringify({ verdict: "approved", notes: ["grounded"] });
  };
  return { ask, calls };
};

/** The same client chooses the service again, for the next month. */
async function orderAgain(w: World, client: string, start: string) {
  const o = await w.s.flow.choose(client, "standard", { start, days: 30 },
    "search-optimisation");
  if (!o.ok) return { client, refused: { code: o.code,
    message: o.message } };
  return { client, order: o.order, job: o.job };
}

/** The second month's payment: as Stripe does, a checkout of its own
 * (the shared stand-in answers every checkout with one session id). */
async function payAgain(w: World, up: { client: string;
  order: { id: string }; job: string }) {
  const { client, order, job } = up;
  await saidYes(w, client, order);
  const asked = await w.s.flow.pay(client, order.id,
    { success: "/ok", cancel: "/no" });
  if (!asked.ok) throw new Error(asked.message);
  const kept = (await w.s.book.order(client, order.id))!;
  const session = `cs_month_${order.id}`;
  await w.s.book.saveOrder({ ...kept, session } as never);
  const ev = signedPaid({ session, client, order: kept.id,
    amount: kept.grossFils, secret: SECRET,
    nowMs: w.h.time.ms(), id: `j-${order.id}` });
  if (!(await w.s.callback(ev.body, ev.header)).ok) {
    throw new Error("the signed event was refused");
  }
  await w.round();
}

/** Signs up, hands the chat over and files one order that was sold
 * with the monthly report (the chat's own start sells none). */
async function fileOrder(w: World, t: Trail, site: string, month: number,
  next?: { client: string; start: string }) {
  const up = next ? await orderAgain(w, next.client, next.start)
    : await signUp(w, "search-optimisation");
  if (!up.order) throw new Error(up.refused?.message ?? "no order");
  const { client, order } = up as Required<typeof up>;
  const records = pgRecords(w.db, w.h.time.iso);
  await startSearchOrder(records, client, order.id, site, true, undefined,
    ["en", "ar"]);
  if (next) {
    // the chat is kept once for a client and service: a later order
    // has none, so it is filed with the steps the chat start records
    for (const [step, proof] of [["brief", undefined],
      ["readback", "the client ordered the month again"]] as const) {
      expect((await recordSearchStep(records, client, order.id, step,
        proof)).ok).toBe(true);
    }
    t.did(`month-${month}-filed`);
    return { up: up as Required<typeof up>, records };
  }
  const ports = w.h.ports as never;
  await chatAct(ports, { agent: async () => ({ say: "Thank you." }),
    reviewer: noChatReviewer }, { kind: "start", client, order: order.id,
    service: "search-optimisation" });
  const got = await w.h.ports.store.get(client, "intake-chat",
    marketingChatKey(client, "search-optimisation"));
  if (!got.ok) throw new Error("no chat");
  await w.h.ports.store.replace(client, "intake-chat", { ...got.record,
    status: "handed-over", floor: { ...got.record.floor,
      site: { value: site, at: w.h.time.iso() },
      language: { value: "both", at: w.h.time.iso() } } }, got.version);
  expect(await startSearchFromChat(ports, records, client))
    .toMatchObject({ started: true });
  t.did(`month-${month}-filed`);
  return { up: up as Required<typeof up>, records };
}

describe("seo-geo: report, revision, next month", () => {
  it("runs a simulated month and the month after", async () => {
    const t = new Trail("seo-report-revise", "en", "SEO-AR");
    const w = await world();
    const site = await localSite();
    const { ask, calls } = recorded();
    const out = mkdtempSync(path.join(tmpdir(), "seo-rr-"));
    const wiring = { env: {}, search: searchWiring({ ask, out,
      rules: RULES, maxPages: 4, gapMs: 0, allowLocal: true }) };
    w.h.useStartOrder(orderStarter(w.h, await machinesOf(w.h, wiring,
      "journey")));
    const env = jobsEnv(w.h, wiring as never, "journey");
    const { up, records } = await fileOrder(w, t, site.url, 1);
    const { client } = up;
    const id = up.order.id;
    await fillSearchForm(w, client, id);
    await payAndStart(w, t, up);
    const get = () => records.get<SearchOrder>("search-order",
      `${client}/${id}`);
    let o = (await get())!;
    // the first set waits for the client, with its preview mailed
    expect(o.done).toContain("preview");
    expect(o.done).not.toContain("handover");
    expect(o.monthly).toBe(true);
    const sets = o.set?.items.length;
    expect(sets).toBeGreaterThan(0);
    const seats = () => calls.filter((c) => c === RULES.seat).length;
    expect(seats()).toBe(1);
    say(`month 1 paid; steps: ${o.done.join(" > ")}`);
    say(`first set: ${sets} changes; seat calls: ${seats()}`);
    t.did("first-preview");
    // the client asks for a revision: a round is used, the set goes
    // back to be written, judged and shown again
    const ask1 = await recordClientAct(env as never, client, id,
      w.h.time.iso(), { kind: "comment", text: "Change the title "
        + "wording on the home page" });
    expect(ask1).toEqual({ ok: true });
    o = (await get())!;
    expect(o.revised).toBe(1);
    expect(o.done).not.toContain("change-set");
    expect(o.done).not.toContain("preview");
    await runJobs(env as never, client, w.h.time.iso());
    o = (await get())!;
    expect(o.done).toEqual(expect.arrayContaining(["change-set",
      "approval", "preview"]));
    expect(o.done).not.toContain("handover");
    expect(seats()).toBe(2);
    const mail = await queuedMessages(records, client);
    expect(mail.filter((m) => m.kind === "preview")).toHaveLength(2);
    say(`revision asked: rounds used ${o.revised}; steps again: `
      + `${o.done.join(" > ")}`);
    say(`seat calls ${seats()}; previews mailed: `
      + `${mail.filter((m) => m.kind === "preview").length}`);
    say("the client's words in the new set: "
      + `${JSON.stringify(o.set).includes("title wording")}`);
    t.did("revision-run");
    // the client approves: hand-over; the report follows its month
    expect(await recordClientAct(env as never, client, id,
      w.h.time.iso(), { kind: "approve" })).toEqual({ ok: true });
    await runJobs(env as never, client, w.h.time.iso());
    o = (await get())!;
    expect(o.done).toContain("handover");
    expect(o.done).not.toContain("monthly-report");
    w.clock.add(31 * 86_400_000);
    await runJobs(env as never, client, w.h.time.iso());
    await runJobs(env as never, client, w.h.time.iso());
    o = (await get())!;
    expect(o.done.filter((d) => d === "monthly-report")).toHaveLength(1);
    expect(o.log).toContain(REPORT);
    expect(calls.filter((c) => c === "marketing-analyst")).toHaveLength(1);
    expect(o.approvedBy).toBe("client");
    say(`month 1 whole: ${o.done.join(" > ")}; approved by `
      + `${o.approvedBy}; pack: ${Object.keys(o.pack ?? {}).length} files`);
    say(`month 1 report: ${o.log.at(-1)}`);
    t.did("month-1-report");
    // the next month: the client orders again (the sprint cadence);
    // the site is read again, and a report of its own follows
    const m2 = await fileOrder(w, t, site.url, 2, { client,
      start: "2027-01-20" });
    const id2 = m2.up.order.id;
    expect(id2).not.toBe(id);
    await fillSearchForm(w, client, id2);
    await answerList(w, client, id2);
    await payAgain(w, m2.up);
    const get2 = () => records.get<SearchOrder>("search-order",
      `${client}/${id2}`);
    expect((await get2())?.done).toContain("preview");
    expect((await get2())?.log).toEqual([]);
    expect(await recordClientAct(env as never, client, id2,
      w.h.time.iso(), { kind: "approve" })).toEqual({ ok: true });
    await runJobs(env as never, client, w.h.time.iso());
    expect((await get2())?.done).not.toContain("monthly-report");
    w.clock.add(31 * 86_400_000);
    await runJobs(env as never, client, w.h.time.iso());
    await runJobs(env as never, client, w.h.time.iso());
    const next = (await get2())!;
    expect(next.done.filter((d) => d === "monthly-report")).toHaveLength(1);
    expect(next.log).toContain(REPORT);
    expect(calls.filter((c) => c === "marketing-analyst")).toHaveLength(2);
    // month one is left as it was: one report, not rewritten
    expect((await get())?.log.filter((l) => l === REPORT)).toHaveLength(1);
    say(`month 2 whole: ${next.done.join(" > ")}`);
    say(`month 2 report: ${next.log.at(-1)}; analyst calls: `
      + `${calls.filter((c) => c === "marketing-analyst").length}`);
    t.did("month-2-report");
    site.close();
    t.end();
  });
});

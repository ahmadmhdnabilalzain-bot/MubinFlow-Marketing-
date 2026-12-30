// The live run of the dated timeline (LEDGER 4yn, 4kg): each service's
// own jobs run over file records with fictional data, and the timeline
// reads those records back. Only the makers are stand-ins: no model
// call, no network. TIMELINE_LIVE_OUT=<file> files what was shown.
import { appendFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { fileRecords } from
  "../../../packages/worker-service/src/records";
import { JOBS } from "../../../packages/worker-service/src/jobs-table";
import { SERVICE_DEFAULTS } from
  "../../../packages/worker-service/src/settings";
import { socialOrderJobs } from
  "../../../packages/worker-service/src/social-order";
import {
  confirmSocialBrief, markSocialPaid, openSocialOrder, recordSocialAct,
  recordsPorts,
} from "../../../packages/worker-service/src/social-order-store";
import {
  logoEvents, markLogoPaid, openLogoOrder,
} from "../../../packages/worker-service/src/logo-store";
import { recordLogoPayment } from
  "../../../packages/worker-service/src/logo-events";
import { logoAct } from
  "../../../packages/worker-service/src/logo-acts";
import { logoJobs, logoOrderPorts } from
  "../../../packages/worker-service/src/logo-ports";
import { standInMakers } from
  "../../../packages/worker-service/src/logo-standin";
import { stub } from
  "../../../packages/worker-service/tests/social-order-kit";
import { own, rig as adsRig } from
  "../../../packages/worker-service/tests/ads-kit";
import { orderTimeline } from "../src/lib/order-timeline";
import {
  adsView, logoView, socialView, type ServiceView,
} from "../src/lib/service-timeline";
import {
  adsRaw, logoRaw, socialRaw,
} from "../src/server/service-timeline-node";
import { asSold } from "./social-sold";

const C = "demo-bakery";
const T0 = Date.parse("2026-12-01T06:00:00Z");
const at = (hours: number) =>
  new Date(T0 + hours * 3_600_000).toISOString();
let folder = "";
const records = () => fileRecords(path.join(folder, "service"));

beforeAll(() => {
  folder = mkdtempSync(path.join(tmpdir(), "timeline-records-"));
  vi.stubEnv("MARKETING_SERVICE_FOLDER", folder);
});
afterAll(() => {
  vi.unstubAllEnvs();
  rmSync(folder, { recursive: true, force: true });
});

function shown(title: string, v: ServiceView) {
  const rows = orderTimeline({ extra: v.facts, orderId: "o1" }, null);
  const out = process.env["TIMELINE_LIVE_OUT"];
  if (out) appendFileSync(out, `\n${title}\n` + rows.map((r) =>
    `  ${r.at}  ${r.step}`).join("\n") + "\n");
  return rows.map((r) => r.step).reverse();
}

const jobEnv = (ports: object) => ({ records: records(),
  settings: SERVICE_DEFAULTS, owner: "t", ports,
  host: { run: {}, ports: {
    notify: { put: async () => ({ ok: true }) },
<<<<<<< HEAD
    store: { list: async () => ({ ok: true, records: [] }),
      get: async () => ({ ok: false }),
||||||| merged common ancestors
    store: { get: async () => ({ ok: false }),
=======
    store: { get: async () => ({ ok: false }),
      list: async () => ({ ok: true, records: [] }),
      transaction: async () => ({ ok: false, code: "not-found" }),
>>>>>>> origin/claude/w-fourth-join
      acquireRunLease: async () => ({ ok: true }),
      releaseRunLease: async () => ({ ok: true }) } } } }) as never;
/** The client's messages go out, as the sending job does: silence is
 * counted only from a message that was really sent. */
async function send(when: string) {
  const r = records();
  for (const m of await r.list<{ id?: string }>("client-message")) {
    const key = (m as { key: string }).key;
    if (!await r.get("client-message-sent", key)) {
      await r.put("client-message-sent", key, { at: when });
    }
  }
}
const row = (id: string) => JOBS.find((j) => j.id === id)!;

describe("a social order's records", () => {
  it("date the brief, a silence approval and all approved", async () => {
    const r = records(), doors = stub();
    await openSocialOrder(r, { client: C, order: "o1", count: 3,
      business: "Kestrel Bakery", regulated: false,
      perPeriod: { static: 3, carousel: 0, motion: 0, cinematic: 0 } });
    await confirmSocialBrief(r, C, "o1", { business: "Kestrel Bakery",
      sector: "bakery", goals: "orders", tone: "warm", days: [] }, at(1));
    await markSocialPaid(r, C, "o1", { order: "o1", paid: true,
      event: { id: "evt-1", amount: 100, currency: "aed", at: at(2) } });
    const env = jobEnv({ socialOrders: asSold(
      recordsPorts(r, doors.ports), 3) });
    const tick = async (h: number) => {
      await socialOrderJobs(env, row("social-order"), C, at(h),
        "Asia/Dubai");
      await send(at(h));
    };
    await tick(3);
    await recordSocialAct(r, C, "o1",
      { piece: "p1", kind: "approve" }, at(4));
    await tick(5);
    for (let h = 29; h < 400; h += 24) await tick(h);
    const steps = shown("social", socialView(await socialRaw(C, "o1")));
    expect(steps.slice(0, 3)).toEqual(["social-briefed", "paid",
      "social-shown"]);
    expect(steps.filter((s) => s === "social-approved")).toHaveLength(1);
    expect(steps.filter((s) => s === "social-silence")).toHaveLength(2);
    expect(steps.slice(-2)).toEqual(["social-settled",
      "social-delivered"]);
  });
});

describe("a logo order's records", () => {
  it("date intake, kit, approval and delivery (4wy: no naming)", async () => {
    const r = records(), ev = logoEvents(r);
    let now = at(2);
    await openLogoOrder(r, { client: C, order: "L1", at: now,
      confirmedAt: at(1), regulated: false, intake: { name: "Kestrel",
        feelings: "warm", uses: "shop sign" } });
    await markLogoPaid(r, C, "L1", { paid: true, event: { id: "e1",
      amount: 100, currency: "aed", at: at(2) } });
    const env = jobEnv({ logoOrders: logoOrderPorts(ev,
      standInMakers(r, ev.list, () => "zips/x.zip"), () => now),
    logoClient: { events: ev } });
    const tick = async (h: number) => { now = at(h);
      await logoJobs(env, row("logo-order"), C, now, "Asia/Dubai"); };
    await tick(3);
    await tick(3);
    await logoAct(env, ev, C, "L1", { kind: "pick", concept: "c1-1" },
      at(4));
    await tick(5);
    await logoAct(env, ev, C, "L1", { kind: "accept" }, at(6));
    await tick(7);
    const steps = shown("logo", logoView(await logoRaw(C, "L1")));
    expect(steps).toEqual(["logo-briefed", "paid",
      "logo-shown", "logo-picked", "logo-files", "logo-checked",
      "logo-accepted", "logo-delivered"]);
  });
  it("read an order kept in the second store", async () => {
    await recordLogoPayment(records(), C, "L2", "e2", at(2));
    const v = logoView(await logoRaw(C, "L2"));
    expect(shown("logo, second store", v)).toEqual(["paid"]);
    expect(v.passed).toEqual(["logo-brief", "paid"]);
  });
});

describe("an ads order's records", () => {
  it("date link, plan, build and a change asked", async () => {
    const r = adsRig();
    r.ports.preview.rewrite = async (_c, _o, old) => old;
    (r.e as { records: unknown }).records = records();
    await r.pay(at(1));
    r.st.linked = [own("meta"), own("tiktok")];
    await r.tick(at(2));
    r.act({ id: "c1", kind: "revise", creative: "cr-meta",
      note: "warmer", at: at(3) });
    await r.tick(at(4));
    for (const x of ["cr-meta", "cr-tiktok"]) {
      r.act({ kind: "approve-creative", creative: x, at: at(5) });
    }
    await r.tick(at(6));
    const view = adsView(await adsRaw(C, "o1"));
    expect(shown("ads", view).filter((s) => s !== "paid")).toEqual(
      ["ads-linked", "ads-planned", "ads-shown", "ads-changed",
        "ads-built"]);
  });
});

describe("an order filed without dates", () => {
  it("shows no line for them", async () => {
    await records().put("ads-order-config", `${C}/o9`,
      { paid: true, paidAt: at(1) });
    await records().put("ads-order", `${C}/o9`, { step: "money",
      creatives: {}, launched: {} });
    const view = adsView(await adsRaw(C, "o9"));
    expect(view.facts.map((f) => f.step)).toEqual(["paid"]);
  });
});

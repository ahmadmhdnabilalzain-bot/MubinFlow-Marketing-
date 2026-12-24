// The open steps of the logo and the social-campaigns journeys, one
// failing step for each open row (LEDGER 4sy, 4st): after a signed
// payment the host must show, for each service, what the other
// services already show. Each step names its row and says what the
// production door must show; it stops at the first missing thing and
// passes by itself when the machine lands. No picture, no model call.
import { describe, expect, it } from "vitest";
import { allOrderWatch } from "../../packages/host-prod/src";
import { pgRecords } from "../../packages/host-prod/src/kv";
import { queuedMessages }
  from "../../packages/worker-service/src/client-messages";
import { appHasRoute, LANGS, Trail, type Lang } from "./kit";
import { confirmLogoBrief, payAndStart, signUp, world, type World }
  from "./world";
import { sendMail } from "./mail";
import {
  logoEvents, logoAct, runJobs, type JobEnv,
} from "../../packages/worker-service/src";
import { jobsEnv } from "../../packages/host-prod/src/runner-steps";
import { launchAds, paidAdsClient, recordedPlatform } from "./ads-drive";

type Svc = { name: string; service: string; prefix: string;
  parked?: string; rows: {
  machine: string; pick?: string; preview: string; delivery: string;
  reminders: string; close: string } };
const SERVICES: Svc[] = [
  { name: "logo", service: "logo-identity", prefix: "LOGO", rows: {
    machine: "LOGO-06", pick: "LOGO-07", preview: "LOGO-10",
    delivery: "LOGO-13", reminders: "LOGO-15", close: "LOGO-16" } },
  { name: "social-campaigns", service: "paid-social", prefix: "CAM",
    rows: { machine: "CAM-06", preview: "CAM-10",
      delivery: "CAM-08",
      reminders: "CAM-15", close: "CAM-16" } },
];

async function paid(w: World, t: Trail, service: string) {
  const up = await signUp(w, service);
  if (!up.order) throw new Error(up.refused?.message ?? "no order");
  const unit = await payAndStart(w, t, up as Required<typeof up>);
  return { up: up as Required<typeof up>, unit };
}

/** The logo client's moves through the production door, then the
 * jobs at the later instants (the host clock is fixed): the pick, its
 * five minutes, the kit, the client's acceptance, the delivery. */
async function driveLogo(w: World, client: string, order: string) {
  const env = jobsEnv(w.h, w.wiring, "journey") as unknown as JobEnv;
  const ev = logoEvents(pgRecords(w.h.db, w.h.time.iso));
  const t0 = w.clock();
  const go = async (min: number, f?: () => Promise<unknown>) => {
    w.clock.set(t0 + min * 60_000);
    const r = f ? await f() : undefined;
    await runJobs(env, client, w.h.time.iso());
    return r as never;
  };
  const act = (a: Parameters<typeof logoAct>[4]) => () => logoAct(env, ev,
    client, order, a, w.h.time.iso());
  const pick = await go(1, act({ kind: "pick", concept: "c1-1" }));
  await go(2);
  const late = await go(8, act({ kind: "pick", concept: "c1-2" }));
  await go(9);
  const acc = await go(10, act({ kind: "accept" }));
  await go(11);
  return { pick, late, acc, env, ev };
}

describe.each(SERVICES)("$name: the steps after payment", (s) => {
  describe.each(LANGS)("(%s)", (lang: Lang) => {
    if (s.parked) {
      it.skip(`PARKED (LEDGER 4un, 4uo): ${s.parked}: ${
        Object.values(s.rows).join(", ")}`, () => {});
      return;
    }
    const ads = s.service === "paid-social";
    const setup = async () => {
      const t = new Trail(s.name, lang, `${s.prefix}-AR`);
      // the ads service: the platform is RECORDED doors only (4uo)
      const w = await world(ads ? { ads: recordedPlatform().seams }
        : { madeLogos: true });
      const p = ads ? await paidAdsClient(w, t)
        : await paid(w, t, s.service);
      // the logo designs follow the client's yes to their brief
      if (s.name === "logo") {
        await confirmLogoBrief(w, p.up.client, p.up.order.id);
      }
      const records = pgRecords(w.db, w.h.time.iso);
      const msgs = await queuedMessages(records, p.up.client);
      return { t, w, p, records, msgs };
    };
    it(`${s.rows.machine}: a machine takes the paid order to its first `
      + "made step and tells the client", async () => {
      const x = await setup();
      if (x.p.unit.includes("no order machine")) {
        x.t.stop("making", s.rows.machine, "no machine is joined: the "
          + "paid unit ends 'no order machine is joined'");
      }
      expect(x.msgs.length).toBeGreaterThan(0);
    });
    if (s.rows.pick) {
      it(`${s.rows.pick}: the client may change the pick for 5 minutes, `
        + "then it locks", async () => {
        const x = await setup();
        if (!x.msgs.some((m) => /pick/i.test(m.key))) {
          x.t.stop("pick-lock", s.rows.pick!, "no message names a pick "
            + "or its lock; concepts are not offered for a pick");
        }
      });
    }
    it(`${s.rows.preview}: a preview is mailed at once, its link opens `
      + "a page of the app", async () => {
      const x = await setup();
      const previews = x.msgs.filter((m) => m.kind === "preview"
        || (ads && m.key.startsWith("ads-preview/")));
      if (previews.length === 0) {
        x.t.stop("previews-by-email", s.rows.preview, "no preview mail "
          + "is queued for the client after payment");
      }
      const app = new URL("../../apps/web/src/app", import.meta.url)
        .pathname;
      const dead = previews.map((m) => m.link ?? "").filter((l) =>
        !appHasRoute(app, l));
      if (dead.length > 0) {
        x.t.stop("previews-by-email", s.rows.preview, `dead links: ${
          dead.join(", ")}`);
      }
    });
    it(`${s.rows.delivery}: the delivery is told to the client with a `
      + "link that opens", async () => {
      const x = await setup();
      if (ads) {
        await launchAds(x.p as never, 10);
        const k = (await queuedMessages(x.records, x.p.up.client))
          .map((m) => m.key);
        expect(k.some((m) => m.includes("/launched/"))).toBe(true);
        return;
      }
      const ran = s.name === "logo" ? await driveLogo(x.w,
        x.p.up.client, x.p.up.order.id) : null;
      if (ran) {
        expect(ran.pick.ok).toBe(true);
        expect(ran.late).toMatchObject({ ok: false, code: "pick-locked" });
        expect(ran.acc.ok).toBe(true);
      }
      const msgs = await queuedMessages(x.records, x.p.up.client);
      const d = msgs.find((m) => m.key.endsWith("/delivery"));
      if (d && ran) {
        const app = new URL("../../apps/web/src/app", import.meta.url)
          .pathname;
        expect(appHasRoute(app, d.link ?? "")).toBe(true);
        x.t.line("delivery", d);
      }
      if (!d) {
        x.t.stop("delivery", s.rows.delivery, "no delivery message: "
          + "nothing hands the finished work and its guides to the client");
      }
    });
    it(`${s.rows.reminders}, ${s.rows.close}: the scheduler's order `
      + "rules see the order", async () => {
      const x = await setup();
      const watch = allOrderWatch(x.w.h, ads ? x.w.wiring
        : { env: {} } as never);
      const facts = watch ? await watch.facts(x.p.up.client) : [];
      if (!facts.some((f) => f.order === x.p.up.order.id)) {
        x.t.stop("reminders-and-close", s.rows.reminders, "the "
          + "24-hour reminder, the 30-day close and the 7-day question "
          + "do not see this order: no watch is joined for the service");
      }
    });
  });
});

/** The logo order carried to the client's review with the host clock
 * at `t0` + 11 minutes: picked, locked, the kit made and approved. */
async function toReview(regulated: boolean) {
  const w = await world({ madeLogos: true });
  const t = new Trail("logo", "en", "LOGO-AR");
  const up = await signUp(w, "logo-identity");
  if (!up.order) throw new Error("no order");
  await pgRecords(w.h.db, w.h.time.iso).put("client-regulated", up.client,
    { regulated });
  await payAndStart(w, t, up as Required<typeof up>);
  await confirmLogoBrief(w, up.client, up.order.id);
  const env = jobsEnv(w.h, w.wiring, "journey") as unknown as JobEnv;
  const ev = logoEvents(pgRecords(w.h.db, w.h.time.iso));
  const t0 = w.clock();
  const at = (min: number) => { w.clock.set(t0 + min * 60_000);
    return w.h.time.iso(); };
  await logoAct(env, ev, up.client, up.order.id,
    { kind: "pick", concept: "c1-1" }, at(1));
  // the runner's steps at a minute: the jobs, then the mail they queued
  const run = async (min: number) => {
    await runJobs(env, up.client!, at(min));
    await sendMail(w);
  };
  await run(7);
  const msgs = async () => (await queuedMessages(pgRecords(w.h.db,
    w.h.time.iso), up.client)).map((m) => m.key);
  return { w, env, ev, client: up.client, order: up.order.id, at, run,
    msgs };
}

describe("logo: the client's steps at review", () => {
  it("LOGO-11: one reminder at 24 h, silence approves at 48 h", async () => {
    const x = await toReview(false);
    await x.run(7 + 23 * 60);
    expect((await x.msgs()).some((k) => k.includes("/reminder/")))
      .toBe(false);
    await x.run(7 + 25 * 60);
    await x.run(7 + 26 * 60);
    const k = await x.msgs();
    expect(k.filter((m) => m.includes("/reminder/"))).toHaveLength(1);
    expect(k.some((m) => m.includes("/silence/"))).toBe(false);
    await x.run(7 + 49 * 60);
    await x.run(7 + 50 * 60);
    const after = await x.msgs();
    expect(after.some((m) => m.includes("/silence/"))).toBe(true);
    expect(after.some((m) => m.endsWith("/delivery"))).toBe(true);
  });
  it("LOGO-11: never approved by silence for a regulated client",
    async () => {
      const x = await toReview(true);
      await x.run(7 + 25 * 60);
      await x.run(7 + 100 * 60);
      const k = await x.msgs();
      expect(k.some((m) => m.includes("/silence/"))).toBe(false);
      expect(k.some((m) => m.endsWith("/delivery"))).toBe(false);
      expect(k.filter((m) => m.includes("/reminder/"))).toHaveLength(1);
    });
  it("LOGO-12: two rounds a piece, counted by the order; a third is "
    + "refused", async () => {
      const x = await toReview(true);
      const ask = (piece: "logo" | "stamp") => logoAct(x.env, x.ev,
        x.client, x.order, { kind: "change", piece,
          text: "make the colour warmer" }, x.at(8));
      for (const piece of ["logo", "stamp"] as const) {
        expect((await ask(piece)).ok).toBe(true);
        expect((await ask(piece)).ok).toBe(true);
        expect(await ask(piece)).toMatchObject({ ok: false,
          code: "no-more-rounds" });
      }
    });
});

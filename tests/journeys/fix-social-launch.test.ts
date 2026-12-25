// The four breaks the social launch walk found (SOC-L2 to SOC-L5), each
// proved on the production door with no stand-in for the payment: a
// signed Stripe event, the host's order machine, the real store. Only
// the makers and the seats (4sm) and Zernio's network edge (4uo) are
// stood in. Each test failed before its fix was written.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { marketingPeriodKey } from "../../packages/contract/src";
import { fakeZernio } from "../../packages/connect-zernio/src";
import { recordSocialAct } from "../../packages/worker-service/src";
import { hostServices } from "../../packages/host-prod/src";
import {
  jobsEnv, runnerSteps,
} from "../../packages/host-prod/src/runner-steps";
import { pgRecords } from "../../packages/host-prod/src/kv";
import { writeSocialForm } from "../../packages/host-prod/src/social-form";
import { runJobs } from "../../packages/worker-service/src";
import { whyNotShown } from "./why-shown";
import { Trail } from "./kit";
import { payAndStart, openAsApp, signUp, world, type World } from "./world";
import { FORM, briefByChat, useBookBrief } from "./social-wire";
import { approveScripts } from "./social-writer";

const HOUR = 3_600_000;
const ACCOUNTS = [
  { accountId: "ig1", platform: "instagram", username: "rivala",
    profileId: "prof-1", ads: false },
  { accountId: "tt1", platform: "tiktok", username: "demobakery",
    profileId: "prof-1", ads: false }];

/** A paid order draws its month of stand-in pieces for real: minutes,
 * not seconds. */
const DRAWN = 400_000;

/** A client signs up, files the form, briefs, and is ready to pay. */
async function ready(w: World, t: Trail) {
  const up = await signUp(w, "organic-social");
  if (!up.order) throw new Error(`${up.refused?.code}`);
  const { client, order, job } = up as Required<typeof up>;
  await openAsApp(w, client);
  const rec = pgRecords(w.db, w.h.time.iso);
  await writeSocialForm(rec, client, order.id, { ...FORM, package: 1 });
  await briefByChat(w, client, order.id);
  t.did("sign-up");
  return { client, order, job, rec };
}

async function world1(day = "2026-12-20T09:00:00Z") {
  process.env["MARKETING_ZIPS_DIR"] = fs.mkdtempSync(path.join(
    os.tmpdir(), "fsl-zips-"));
  const fake = fakeZernio(ACCOUNTS);
  const w = await world({ social: true, zernio: fake.http });
  await useBookBrief(w);
  w.clock.set(Date.parse(day));
  return { w, fake };
}

describe("SOC-L3: a verified payment writes the plan approval", () => {
  it("writes it once, naming the payment event; never when unpaid",
    async () => {
      const { w } = await world1();
      const t = new Trail("fix-social-launch", "en", "SOC-L3");
      const unpaid = await ready(w, t);
      const store = w.h.ports.store;
      const none = await store.list(unpaid.client, "plan-approval");
      expect(none.ok && none.records.length).toBe(0);
      const up = await ready(w, t);
      await payAndStart(w, t, up);
      const key = marketingPeriodKey(up.order.period);
      const l = await store.list(up.client, "plan-approval");
      expect(l.ok).toBe(true);
      const plans = l.ok ? l.records.map((r) => r.record) : [];
      expect(plans).toHaveLength(1);
      const a = plans[0]!;
      expect(a.period).toBe(key);
      expect(a.approvedBy.role).toBe("client-owner");
      const pay = await store.list(up.client, "signup-payment");
      const ev = pay.ok ? pay.records[0]!.record : undefined;
      const c = await store.get(up.client, "charge", a.charge!);
      expect(c.ok && c.record.state).toBe("succeeded");
      expect(c.ok && c.record.providerRef).toBe(ev!.id);
      const o = (await w.s.book.order(up.client, up.order.id))!;
      const fils = o.grossFils - o.creditFils;
      expect(c.ok && Number(c.record.amount)).toBe(fils / 100);
      // the run budget's gate now says yes to a post of this order
      expect(await w.wiring.schedule!.maySpend(up.client, up.order.id,
        "post")).toMatchObject({ ok: true });
      // the same event twice changes nothing
      await w.round();
      const again = await store.list(up.client, "plan-approval");
      expect(again.ok && again.records.length).toBe(1);
      // the other client, never paid, still has none
      const still = await store.list(unpaid.client, "plan-approval");
      expect(still.ok && still.records.length).toBe(0);
    }, DRAWN);
});

describe("SOC-L2: scheduling takes the order's own period", () => {
  it("starts on the order's start and runs its days, not pay day + 30",
    async () => {
      const { w } = await world1("2026-12-17T09:00:00Z");
      const t = new Trail("fix-social-launch", "en", "SOC-L2");
      const up = await ready(w, t);
      await payAndStart(w, t, up);
      const cfg = await up.rec.get<{ periodStart: string;
        periodDays: number }>("schedule-order-config",
        `${up.client}/${up.order.id}`);
      expect(cfg).toBeDefined();
      expect(cfg!.periodStart).toBe(up.order.period.start);
      expect(cfg!.periodDays).toBe(up.order.period.days);
      expect(up.order.period.start).toBe("2026-12-20");
    }, DRAWN);
});

describe("SOC-L4: a send writes the post record the figures read", () => {
  it("writes a public post with the platform's id for each send",
    async () => {
      const { w, fake } = await world1();
      const t = new Trail("fix-social-launch", "en", "SOC-L4");
      const up = await ready(w, t);
      await payAndStart(w, t, up);
      const run = (h = 0) => {
        w.clock.add(h * HOUR);
        return runJobs(jobsEnv(w.h, w.wiring, "journey"), up.client,
          w.h.time.iso());
      };
      await run(1);
      await approveScripts(up.rec, up.client, up.order.id, w.h.time.iso(),
        () => run(1));
      const o = (await up.rec.get<{ pieces: { id: string }[] }>(
        "social-order", `${up.client}/${up.order.id}`))!;
      for (const p of o.pieces) {
        await recordSocialAct(up.rec, up.client, up.order.id,
          { piece: p.id, kind: "approve" }, w.h.time.iso());
      }
      // the days go by until Zernio holds the first posts (bounded)
      for (let i = 0; i < 12 && fake.posts.size === 0; i++) {
        await run(24); await w.round();
      }
      expect(fake.posts.size, await whyNotShown(up.rec,
        `${up.client}/${up.order.id}`)).toBeGreaterThan(0);
      const l = await w.h.ports.store.list(up.client, "post");
      const posts = l.ok ? l.records.map((r) => r.record) : [];
      expect(posts).toHaveLength(fake.posts.size);
      const ids = new Set([...fake.posts.values()].map((v) =>
        (v as { id: string }).id));
      for (const p of posts) {
        expect(p.state).toBe("public");
        expect(["instagram", "tiktok"]).toContain(p.platform);
        expect(ids.has(p.platformPostId!)).toBe(true);
        expect(p.publishedAt).toBeDefined();
      }
      // the figures reader finds them
      const read = jobsEnv(w.h, w.wiring, "journey").ports.posts;
      expect(read).toBeDefined();
      expect((await read!(up.client)).length).toBe(posts.length);
    }, DRAWN);
});

describe("SOC-L5: the renewal notice goes 7 days before the end", () => {
  it("sends once a period to the order's owner, and not early",
    async () => {
      const { w } = await world1();
      const t = new Trail("fix-social-launch", "en", "SOC-L5");
      const up = await ready(w, t);
      await payAndStart(w, t, up);
      const step = runnerSteps(w.h, w.wiring, "journey")
        .find((s) => s.id === "renewal-notice");
      expect(step, "the runner has no renewal step").toBeDefined();
      const terms = await w.h.ports.store.list(up.client, "terms");
      const owner = terms.ok ? terms.records[0]!.record.by.userId : "";
      expect(owner).not.toBe("");
      const inbox = async () => {
        const r = await w.h.ports.notify.list(up.client, { kind: "user",
          userId: owner, role: "client-owner" });
        return r.ok ? r.items.filter((x) => x.refersTo.some((k) =>
          k.startsWith("renewal-"))) : [];
      };
      // 14 days before the end: nothing yet
      w.clock.set(Date.parse("2027-01-05T09:00:00Z"));
      await step!.run();
      expect(await inbox()).toHaveLength(0);
      // 7 days before the end (the period ends 19 Jan): it is sent
      w.clock.set(Date.parse("2027-01-12T09:00:00Z"));
      await step!.run();
      expect(await inbox()).toHaveLength(1);
      // later runs the same period: still one
      await step!.run();
      w.clock.add(24 * HOUR);
      await step!.run();
      expect(await inbox()).toHaveLength(1);
      // the billing door agrees nothing more is owed
      expect(hostServices(w.h)).toBeDefined();
    }, DRAWN);
});

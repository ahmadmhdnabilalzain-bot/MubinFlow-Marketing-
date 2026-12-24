// A disconnect pauses the campaigns that are running; connecting again
// starts those, and only those, while the order still allows it.
import { describe, expect, it } from "vitest";
import {
  adsRunJobs, openAdsOrder,
} from "@payroll/marketing-worker-service";
import { pgRecords } from "../src/kv";
import { CLIENT } from "./kit";
import { chosen, script, seen, signIn } from "./threads-google-kit";

const unlink = (h: any) => h.ports.connector.unlink(h.capabilities.link,
  CLIENT, "google-ads");
const enables = () => seen.filter((x) => x.url.endsWith(":mutate")
  && x.body.includes('"status":"ENABLED"'));

/** A started campaign of a paid, approved order, as the switch holds. */
async function started(hold: object = {}) {
  const g = await chosen();
  const made = await g.build();
  if (!made.ok) throw new Error(made.why);
  await g.held(made);
  await g.start(made);
  const rec = pgRecords(g.h.db, g.h.time.iso), env = g.doors.env();
  await openAdsOrder(env, { client: CLIENT, order: "o1",
    at: g.h.time.iso(), event: { id: "pay-1" } }, false);
  const key = `${CLIENT}/o1/9`;
  await rec.put("ads-switch", key, { client: CLIENT, order: "o1",
    platform: "google", built: made.built, holds: hold,
    observed: "live", ran: g.h.time.iso(), approval: { plan: "p",
      totalAed: 3000, by: "o", at: g.h.time.iso(),
      how: "client-signed-in" } });
  script.status = "ENABLED";
  const ports: typeof g.doors.ports = { ...g.doors.ports,
    maySpend: async () => ({ ok: true }) };
  const day = async (p = ports) => {
    g.time.add(86_400_000);
    await adsRunJobs(env, p, CLIENT, g.h.time.iso());
  };
  const off = async () => {
    expect(await unlink(g.h)).toMatchObject({ ok: true });
    script.status = "PAUSED";
  };
  const on = async () => {
    await (await signIn(g.h, "google-ads")).done();
    seen.length = 0;
  };
  const told = async () => (await rec.list<{ en: string }>(
    "client-messages", `${CLIENT}/`)).map((x) => x.value.en);
  return { ...g, rec, ports, day, off, on, told, key };
}

describe("connecting Google Ads again", () => {
  it("starts what our disconnect paused", async () => {
    const g = await started();
    await g.off();
    await g.day();
    expect((await g.told()).join()).not.toContain("have not started it");
    await g.on();
    await g.day();
    expect(enables()).toHaveLength(1);
  });

  it("leaves what the client paused in their account", async () => {
    const g = await started();
    script.status = "PAUSED";
    await g.day();
    await g.off();
    await g.on();
    await g.day();
    expect(enables()).toHaveLength(0);
  });

  it("leaves what the team or the client's crisis hold paused",
    async () => {
      const g = await started({ crisis: "2026-12-07" });
      await g.off();
      await g.on();
      await g.day();
      expect(enables()).toHaveLength(0);
    });

  it("leaves it paused when the order may no longer spend", async () => {
    const g = await started();
    await g.off();
    await g.on();
    await g.day({ ...g.ports, maySpend: async () =>
      ({ ok: false as const, reason: "not paid" }) });
    expect(enables()).toHaveLength(0);
  });

  it("leaves it paused past its last day", async () => {
    const g = await started();
    await g.off();
    await g.on();
    g.time.add(60 * 86_400_000);
    await g.day();
    expect(enables()).toHaveLength(0);
  });
});

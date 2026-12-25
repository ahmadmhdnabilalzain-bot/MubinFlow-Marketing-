// A new client signs up, answers, confirms, the brief task runs, the
// client says yes, and payment is ASKED: for every service, and for two
// orders of one client at once. No filed fixture brief.
import { describe, expect, it } from "vitest";
import { openAsApp, signUp, world } from "./world";
import { marketingFixture } from
  "../../packages/marketing/src/marketing";
import { clientYes, signedChat, walkBrief } from "./signed-intake";
import { fileForm } from "./social-wire";
import { FORM, recordedPlatform } from "./ads-drive";
import { handInAdFiles } from "./ad-files";
import { adsFormStore } from "../../packages/host-prod/src/ads-form";
import type { MarketingIntakeService } from "../../packages/contract/src";

const SERVICES = ["website", "logo-identity", "organic-social",
  "search-optimisation", "paid-social"] as const;

async function orderedBy(service: MarketingIntakeService) {
  // the ad platforms are recorded doors: no network, nothing real
  const w = await world({ freshSessions: true,
    ads: recordedPlatform().seams });
  const up = await signUp(w, service);
  if (!("order" in up) || !up.order) throw new Error("refused");
  await openAsApp(w, up.client);
  // the app's set-up writes the content choice beside the profile
  const choice = await w.h.ports.store.create(up.client, "content-choice",
    { ...marketingFixture("content-choice"), client: up.client } as never);
  if (!choice.ok) throw new Error(choice.message);
  if (service === "organic-social") {
    await fileForm(w, up.client, up.order.id);
  }
  if (service === "paid-social") {
    const form = await adsFormStore(w.h.db, w.h.time.iso).save(up.client,
      up.order.id, FORM as never);
    if (!form.ok) throw new Error(form.why);
    await handInAdFiles(w, up.client, ["meta"]);
  }
  await signedChat(w, up.client, up.order.id, service);
  return { w, client: up.client, order: up.order.id };
}

const askPay = (w: Awaited<ReturnType<typeof world>>, client: string,
  order: string) => w.s.flow.pay(client, order,
  { success: "/ok", cancel: "/no" });

/** The client's yes on each signed brief the walk leaves waiting. */
async function approveWaiting(w: Awaited<ReturnType<typeof world>>,
  client: string) {
  const l = await w.h.ports.store.list(client, "document",
    (d) => d.envelope.artifact === "client-brief"
      && d.envelope.status === "signed-off"
      && d.envelope.clientApproval === undefined);
  if (!l.ok) throw new Error(l.message);
  for (const r of l.records) {
    await clientYes(w, client, r.record.envelope.version);
  }
  return l.records.length;
}

describe("the brief the agents write is found, and payment is asked", () => {
  it.each(SERVICES)("%s", async (service) => {
    const { w, client, order } = await orderedBy(service);
    expect((await askPay(w, client, order)).ok).toBe(false);
    const first = await walkBrief(w, client);
    expect(first.problems).toEqual([]);
    expect(await approveWaiting(w, client)).toBe(1);
    const asked = await askPay(w, client, order);
    expect(asked.ok, JSON.stringify(asked)).toBe(true);
    await w.h.close();
  }, 120_000);

  it("two orders at once: a brief each, payment asked for each",
    async () => {
      const one = await orderedBy("organic-social");
      const { w, client } = one;
      const two = await w.s.flow.choose(client, "standard",
        { start: "2026-12-20", days: 45 }, "search-optimisation");
      if (!two.ok) throw new Error(two.message);
      await signedChat(w, client, two.order.id, "search-optimisation");
      const walked = await walkBrief(w, client);
      expect(walked.problems).toEqual([]);
      const read = [...walked.seen.values()].map((o: any) =>
        o.signed.service).sort();
      expect(read).toEqual(["organic-social", "search-optimisation"]);
      expect(await approveWaiting(w, client)).toBe(2);
      for (const order of [one.order, two.order.id]) {
        const asked = await askPay(w, client, order);
        expect(asked.ok, JSON.stringify(asked)).toBe(true);
      }
      await w.h.close();
    }, 120_000);
});

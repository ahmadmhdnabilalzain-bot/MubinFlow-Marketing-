// A new client who has signed up, filled the service's form and signed
// the chat, and the client's own acts after the brief is written.
import { openAsApp, signUp, world } from "./world";
import { marketingFixture } from
  "../../packages/marketing/src/marketing";
import { clientYes, signedChat } from "./signed-intake";
import { fileForm } from "./social-wire";
import { FORM, recordedPlatform } from "./ads-drive";
import { handInAdFiles } from "./ad-files";
import { adsFormStore } from "../../packages/host-prod/src/ads-form";
import { writeSearchForm } from
  "../../packages/host-prod/src/search-form";
import { pgRecords } from "../../packages/host-prod/src/kv";
import type { MarketingIntakeService } from "../../packages/contract/src";

export async function orderedBy(service: MarketingIntakeService,
  other: Record<string, string> = {}) {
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
  if (service === "search-optimisation") {
    const filed = await writeSearchForm(pgRecords(w.db, w.h.time.iso),
      up.client, up.order.id, { site: "https://bakery.example",
        sector: "food", areas: ["dubai"], goals: ["calls"],
        languages: ["en"] } as never);
    if (!filed.ok) throw new Error(filed.message);
  }
  if (service === "paid-social") {
    const form = await adsFormStore(w.h.db, w.h.time.iso).save(up.client,
      up.order.id, FORM as never);
    if (!form.ok) throw new Error(form.why);
    await handInAdFiles(w, up.client, ["meta"]);
  }
  await signedChat(w, up.client, up.order.id, service, other);
  return { w, client: up.client, order: up.order.id };
}

export const askPay = (w: Awaited<ReturnType<typeof world>>, client: string,
  order: string) => w.s.flow.pay(client, order,
  { success: "/ok", cancel: "/no" });

/** The client's yes on each signed brief the walk leaves waiting. */
export async function approveWaiting(w: Awaited<ReturnType<typeof world>>,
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


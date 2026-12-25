// A new client who has signed up, filled the service's form and signed
// the chat, and the client's own acts after the brief is written.
import { openAsApp, signUp, world } from "./world";
import { marketingFixture } from
  "../../packages/marketing/src/marketing";
import { clientYes, signedChat, walkBrief } from "./signed-intake";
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


/** The brief by its real road for an order already signed up: what the
 * app's set-up writes is put where it is missing, then the chat, the
 * hand-over, the brief task and the client's yes. */
export async function signedBrief(w: Awaited<ReturnType<typeof world>>,
  client: string, order: string, service: MarketingIntakeService) {
  for (const [c, f] of [["profile", "client-profile"],
    ["content-choice", "content-choice"]] as const) {
    if ((await w.h.ports.store.get(client, c, client)).ok) continue;
    const made = await w.h.ports.store.create(client, c,
      { ...marketingFixture(f), client } as never);
    if (!made.ok) throw new Error(made.message);
  }
  const terms = await w.h.ports.store.list(client, "terms");
  if (!terms.ok) throw new Error("no terms");
  const open = await w.h.openClient(client, {
    ...terms.records[0]!.record.by, role: "client-owner" });
  if (!open.ok) throw new Error(open.message);
  await signedChat(w, client, order, service);
  const walked = await walkBrief(w, client);
  if (walked.problems.length) throw new Error(walked.problems.join("; "));
  if (await approveWaiting(w, client) !== 1) {
    throw new Error("the brief did not wait for the client's yes");
  }
}

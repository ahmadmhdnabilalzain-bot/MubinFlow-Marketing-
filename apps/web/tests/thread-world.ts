// A client with a full thread, made by the flow's own functions where
// they can run here: an intake chat, a zip delivery with its message,
// the follow-up "no host yet" and its 30-day reminder, a site-live
// notice and an adjustment chat. For the thread tests and the live run.
import { createHash } from "node:crypto";
import {
  marketingBuildZip, marketingDeliveryText, marketingFollowUpTick,
  marketingRaiseNoHost, type MarketingIntakeAgent,
} from "@payroll/marketing/marketing";
import { marketingDeliveryKey } from "@payroll/contract";
import { loadFixture } from
  "../../../packages/contract/tests/marketing-fixture";
import { chatAct, noChatReviewer } from "../src/server/chat-run";
import { CLIENT, jobWorld } from "./job-world";

type W = Awaited<ReturnType<typeof jobWorld>>;
export const ZIP_SITE = [{ path: "index.html",
  bytes: Buffer.from("<h1>Kestrel Bakery</h1>") },
{ path: "assets/style.css", bytes: Buffer.from("h1{color:#222}") }];

const agent: MarketingIntakeAgent = async () => ({
  say: "Welcome. Tell me about the bakery, please." });

export async function seedThread(w: W, o: { build?: boolean } = {}) {
  const s = w.kit.ports.store, ports = w.kit.ports;
  const who = { agent, reviewer: noChatReviewer };
  await chatAct(ports, who, { kind: "start", client: CLIENT,
    order: w.orderId });
  await chatAct(ports, who, { kind: "reply", client: CLIENT,
    text: "A family bakery in Dubai." });
  const { bytes } = marketingBuildZip("Kestrel Bakery", ZIP_SITE);
  const put = await ports.files.put(CLIENT, { purpose: "other",
    bytes, extension: "zip" });
  if (!put.ok) throw new Error(put.message);
  const at = new Date(Date.now() + 1000).toISOString();
  const d = { client: CLIENT, jobNumber: w.job, version: 1,
    kind: "zip" as const, host: "none-yet" as const,
    name: `${w.job}-v1.zip`, stored: put.ref,
    sha256: createHash("sha256").update(bytes).digest("hex"),
    bytes: bytes.length, files: [{ path: "index.html", bytes: 23 }], at };
  await s.create(CLIENT, "job-delivery", d);
  await s.create(CLIENT, "client-message", { id: `${w.job}/delivery-v1`,
    client: CLIENT, jobNumber: w.job, direction: "out", state: "queued",
    reason: "delivery", text: marketingDeliveryText("Kestrel Bakery"),
    delivery: marketingDeliveryKey(d), at });
  await s.transaction(CLIENT, (tx) =>
    marketingRaiseNoHost(tx, CLIENT, w.job, at));
  const later = new Date(Date.parse(at) + 31 * 86_400_000).toISOString();
  await marketingFollowUpTick({ store: s, now: () => later }, CLIENT);
  await seedAdjust(w, o.build ?? false);
  return { zip: bytes, delivery: d, later };
}

async function seedAdjust(w: W, build: boolean) {
  const s = w.kit.ports.store;
  if (build) {
    const f = loadFixture("website-build");
    const { release: _r, ...base } = f["envelope"] as
      { release?: unknown };
    await s.create(CLIENT, "document", { client: CLIENT,
      jobNumber: w.job, envelope: { ...base, client: CLIENT, version: 40,
        status: "signed-off", signOff: { by: "operations-manager",
          date: "2027-07-01" } }, body: f["body"] } as never);
  }
  const t = (n: number) => new Date(Date.now() + 5000 + n).toISOString();
  await s.create(CLIENT, "adjust-chat", { client: CLIENT,
    jobNumber: w.job, turns: [
      { from: "client", text: "Please make the phone number larger.",
        at: t(1) },
      { from: "agent", text: "I will make it larger. Shall I?",
        at: t(2) }] });
}

/** The site-live notice, as the live check files it. */
export async function seedLiveNotice(w: W) {
  await w.kit.ports.store.create(CLIENT, "job-hosting", {
    client: CLIENT, jobNumber: w.job, host: "cloudflare",
    domain: "kestrelbakery.ae", registrar: "Cloudflare",
    dnsHolder: "cloudflare", at: new Date().toISOString(),
    by: { kind: "client", id: w.owner.signer.userId } });
  return w.kit.ports.notify.put(CLIENT, { to: { kind: "user",
    userId: w.owner.signer.userId, role: "client-owner" },
  kind: "to-read", refersTo: ["site-live", w.job.toLowerCase()] });
}

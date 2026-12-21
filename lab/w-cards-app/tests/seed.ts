// The walk up to the paid order, through the product's own doors: the
// sign-up by e-mail code, the intake chat (its agent and reviewer
// recorded), the confirmed brief, the price asked and paid by a signed
// event. A made-up software firm; no real client.
import {
  hostServices,
} from "../../../packages/host-prod/src";
import { marketingIntakeChat }
  from "../../../packages/marketing/src/marketing";
import { giveRecommendation }
  from "../../../packages/signup/tests/kit";
import { loadFixture }
  from "../../../packages/contract/tests/marketing-fixture";
import { signedPaid } from "../../../tests/journeys/kit";
import { turns } from "./intake-turns";
import { ENV, makeRunFolder, openHost } from "./common";

export const EMAIL = "noor@demo-software.example";

async function signUp(h: any, s: any) {
  const started = await s.flow.start(EMAIL);
  if (!started.ok) throw new Error(started.message);
  const ok = await s.flow.confirm(started.proof, s.proof.sent.at(-1)!.code);
  if (!ok.ok) throw new Error(ok.message);
  const c = await s.flow.complete({ mobile: "0500000001", email: EMAIL,
    proof: started.proof, business: "Demo Software",
    terms: s.texts.terms.version, privacy: s.texts.privacy.version });
  if (!c.ok) throw new Error(c.message);
  await giveRecommendation({ host: { ports: { store: h.ports.store } } } as
    never, c.client);
  const o = await s.flow.choose(c.client, "standard",
    { start: "2026-12-22", days: 45 }, "website");
  if (!o.ok) throw new Error(o.message);
  return { client: c.client as string, order: o.order, job: o.job as string };
}

async function chat(h: any, client: string, order: string) {
  let n = 0;
  const c = marketingIntakeChat({ ports: h.ports as never,
    agent: async () => turns[Math.min(n++, turns.length - 1)] as never,
    reviewer: async () => ({ enough: true, gaps: [] }) });
  const said = [await c.start({ client, order, service: "website" })];
  for (const words of ["We build software for clinics in Dubai.",
    "Home, products, contact; a demo booking; both languages. I like "
      + "example.com/clinic.",
    "Yes, that is everything. I like example.com/clinic."]) said.push(await c.reply(client, words));
  const yes = await c.confirm(client, "yes");
  const handed = yes.ok ? await c.handOver(client) : yes;
  if (!handed.ok) throw new Error(`${handed.message} ${JSON.stringify(
    [said, yes])}`);
}

/** The signed brief as the account manager files it, with the client's
 * own approval: two products in stock. */
async function confirmBrief(h: any, client: string, job: string) {
  const f = loadFixture("client-brief");
  const { release: _r, ...base } = f["envelope"] as { release?: unknown };
  const body = structuredClone(f["body"]) as any;
  body.offerAndSalesProcess.heroStock = ["Demo Software - Bookings",
    "Demo Software - Records"].map((product) => ({ product, inStock: true,
    source: "made-up", date: "2026-12-20" }));
  const made = await h.ports.store.create(client, "document", { client,
    jobNumber: job, envelope: { ...base, client, version: 1,
      status: "signed-off", signOff: { by: "account-manager",
        date: "2026-12-20" }, clientApproval: { name: "Noor",
        role: "client-owner", date: "2026-12-20", proof: "chat" } }, body });
  if (!made.ok) throw new Error(made.message);
}

async function main() {
  makeRunFolder();
  const h = await openHost();
  const s = await hostServices(h).signup();
  const up = await signUp(h, s);
  await chat(h, up.client, up.order.id);
  await confirmBrief(h, up.client, up.job);
  const asked = await s.flow.pay(up.client, up.order.id,
    { success: "/ok", cancel: "/no" });
  if (!asked.ok) throw new Error(asked.message);
  const kept = (await s.book.order(up.client, up.order.id))!;
  const ev = signedPaid({ session: kept.session!, client: up.client,
    order: kept.id, amount: kept.grossFils - kept.creditFils,
    secret: ENV["HOOK"]!, nowMs: h.time.ms(), id: "proof1" });
  const done = await s.callback(ev.body, ev.header);
  if (!done.ok) throw new Error("the signed event was refused");
  console.log(JSON.stringify({ client: up.client, job: up.job,
    order: up.order.id, email: EMAIL }));
  await h.close();
}
main().then(() => process.exit(0), (e) => { console.error(e);
  process.exit(1); });

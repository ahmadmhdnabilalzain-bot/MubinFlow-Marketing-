// The live run of LEDGER 4kg for "an order opens its job": the real
// sign-up flow and the real billing path on the file host, in a scratch
// folder, with the test payments port. Two made-up clients: one buys a
// website, one buys only organic social (a logo here: no website).
// Usage, from packages/host-file:
//   node --import tsx ../../lab/billing-jobs/live-run.ts <scratch>
import { join } from "node:path";
import {
  marketingBilling, marketingClientFolder, marketingFixture,
  marketingFileOrderFile, marketingFolderTree, marketingScopeOf,
} from "../../packages/marketing/src/marketing";
import { MARKETING_SERVICES, MarketingOperatorSettings }
  from "../../packages/contract/src";
import {
  AGENCY_VAT_BP, createFlow, loadTexts, scriptedPay, scriptedProof,
  storeBook, storeStudyFee, storeTiers,
} from "../../packages/signup/src";
import { openFileHost, writeClientFolder }
  from "../../packages/host-file/src";

const arg = process.argv[2];
if (!arg) throw new Error("give a scratch folder outside the repository");
let tick = 0;
const clock = () => new Date(Date.UTC(2026, 11, 16, 9, 0, tick++));
const HASH = "c".repeat(64);
const checks: [string, string, string][] = [];
const expect = (what: string, want: unknown, got: unknown) =>
  checks.push([what, JSON.stringify(want), JSON.stringify(got)]);
const out = (s: string) => console.log(s);

const opened = await openFileHost(join(arg, "host"));
if (!opened.ok) throw new Error(opened.message);
const host = opened.host;
const texts = loadTexts(join(import.meta.dirname,
  "../../packages/signup/texts"));
const supplier = { issuer: "operator-own", tradeName: "Example Agency",
  address: "Placeholder address", contact: "placeholder@example.test",
  taxNumber: "100000000000003", placeholder: true };

async function signUp(email: string, business: string) {
  const proof = scriptedProof(() => clock().getTime());
  const flow = createFlow({
    book: storeBook(host.ports.store, host.capabilities.billing),
    proof: proof.port, pay: scriptedPay().port, supplier, texts,
    now: clock, vatBp: AGENCY_VAT_BP,
    tiers: storeTiers(host.ports.store, clock),
    studyFee: storeStudyFee(host.ports.store, supplier.issuer) });
  const s = await flow.start(email);
  if (!s.ok) throw new Error(s.message);
  await flow.confirm(s.proof, proof.sent.at(-1)!.code);
  const c = await flow.complete({ email, business,
    terms: texts.terms.version, privacy: texts.privacy.version });
  if (!c.ok) throw new Error(c.message);
  return c;
}

const settings = MarketingOperatorSettings.parse(
  marketingFixture("operator-settings"));
const billing = marketingBilling(host.ports, host.capabilities.billing,
  async () => settings, { serviceTerms: () => ({ version: "svc-1",
    wordingHash: HASH }) });
const scope = { markName: "Demo", languages: ["en", "ar"],
  usageList: ["card", "sign"], colours: ["#112233"], pageCount: 5 };
const sheet = { workMicros: 10_000_000, roundMicros: 2_000_000,
  sheetDate: "2026-12-11", lines: [{ label: "pages", count: 3 }] };

async function buy(client: string, id: string, route: string) {
  const session = (host.test.identity.signIn({ userId: "u-" + client,
    name: "Made-up Owner", role: "client-owner" }, client) as any).session;
  const est: any = await billing.orderEstimate({ session, client, id,
    route, inquiry: "brief-1", scope, sheet });
  const card = (await host.ports.payments.saveCard(client,
    { providerRef: "pm_demo_a1" }) as any).cardRef;
  const pay = () => billing.orderService({ session, client, id,
    cardRef: card, expectedPrice: est.order.estimate.price,
    termsAccepted: true, termsHash: HASH });
  return { est, pay };
}

async function inScope(client: string) {
  await host.ports.store.create(client, "content-choice",
    { ...marketingFixture("content-choice"), client });
  await host.ports.store.create(client, "period-budget",
    { ...marketingFixture("period-budget"), client });
  const s = await marketingScopeOf(host.ports.store, client, "2026-12",
    "unknown");
  const ids = s ? s.inScope as string[] : [];
  const svc = MARKETING_SERVICES as unknown as
    { id: string; artifacts: string[] }[];
  return { ids, website: svc.find((x) => x.id === "website")!.artifacts };
}

const one = await signUp("owner-one@example.test", "Dune Bakery");
const two = await signUp("owner-two@example.test", "Palm Cafe");
expect("client numbers", ["C-0001", "C-0002"], [one.number, two.number]);

out("## Client one buys a website\n");
const a = await buy(one.client, "00000000-0000-4000-8000-00000000aa01",
  "website");
if (!a.est.ok) throw new Error(JSON.stringify(a.est));
out(`estimate: job \`${a.est.order.jobNumber}\`, title `
  + `\`${a.est.order.title}\`, state \`${a.est.order.state}\``);
expect("website estimate job", "C-0001-J001", a.est.order.jobNumber);
const before = await inScope(one.client);
expect("website not in scope before payment", false,
  before.ids.includes("website"));
const p1: any = await a.pay();
const p2: any = await a.pay();
out(`payment: ok=${p1.ok} already=${p1.already}; repeated: `
  + `ok=${p2.ok} already=${p2.already}; effects on the payments port: `
  + host.test.payments.effects());
expect("one payment effect", 1, host.test.payments.effects());
const o1: any = (await host.ports.store.get(one.client, "service-order",
  "00000000-0000-4000-8000-00000000aa01"));
out(`order: state \`${o1.record.state}\`, jobNumber `
  + `\`${o1.record.jobNumber}\``);
expect("order carries the job", "C-0001-J001", o1.record.jobNumber);
const jobs1: any = await host.ports.store.list(one.client, "job");
out(`jobs held: ${jobs1.records.map((r: any) => r.record.number)}`);
expect("one job after two pay calls", 1, jobs1.records.length);
const filed: any = await marketingFileOrderFile({
  store: host.ports.store, now: () => clock().toISOString() },
{ client: one.client, jobNumber: "C-0001-J001", version: 1,
  at: clock().toISOString(), by: { kind: "agent", id: "account-manager" },
  sections: { "client-brief": ["onboarding-pack v1"],
    assessments: ["assessment-website v1"] } });
expect("order file v1 filed", true, filed.ok);
const after = await inScope(one.client);
expect("website in scope after payment", true, after.ids.includes("website"));
out(`scope in: ${after.ids.join(", ")}`);
out(`website artifacts: ${after.website.join(", ")}`);

out("\n## Client two buys a logo only (no website)\n");
const b = await buy(two.client, "00000000-0000-4000-8000-00000000bb01",
  "logo");
await b.pay();
out(`order job \`${b.est.order.jobNumber}\``);
expect("second client own job", "C-0002-J001", b.est.order.jobNumber);
const none = await inScope(two.client);
expect("website not in scope for logo buyer", false,
  none.ids.includes("website"));
out(`scope in: ${none.ids.join(", ")}`);

const root = join(arg, "tree");
await writeClientFolder(host.ports.store, root, one.client);
await writeClientFolder(host.ports.store, root, two.client);
for (const c of [one.client, two.client]) {
  const all = await marketingClientFolder(host.ports.store, c);
  out(`\n## Folder tree of ${c}\n\n\`\`\`\n`
    + marketingFolderTree(all.ok ? all.files : []) + "\n```");
}
out("\n## Expected and actual\n\n| Check | Expected | Actual | Result |"
  + "\n|---|---|---|---|");
for (const [w, e, g] of checks) {
  out(`| ${w} | \`${e}\` | \`${g}\` | ${e === g ? "pass" : "FAIL"} |`);
}
if (checks.some(([, e, g]) => e !== g)) process.exitCode = 1;
await host.close();

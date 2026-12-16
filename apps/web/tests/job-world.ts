// A local world for the delivery end of a website job: a run folder
// with one client, its owner, a member, the operator, a job that names
// its sign-up order, and the signed-off documents the build needs.
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  marketingMonthOrderId, type MarketingSigner,
} from "@payroll/contract";
import { marketingOpenJob } from "@payroll/marketing/marketing";
import { loadFixture } from
  "../../../packages/contract/tests/marketing-fixture";
import { kit as hostKit } from "../src/server/host";
import { world } from "../src/server/signup-world";
import type { HostKit } from "../src/server/kit";
import type { Seat } from "../src/server/seat";

export const CLIENT = "kestrel-bakery";
const OPERATOR = "operator-own";
const NEEDS = ["website-copy", "website-visuals", "website-design",
  "measurement-plan", "website-brief", "website-motion-choice",
  "website-motion"];
const ASKED = ["website-brief", "website-motion-choice"];
const SIGNER: Record<string, string> = { "website-copy": "creative-director",
  "website-visuals": "creative-director",
  "website-design": "creative-director",
  "measurement-plan": "account-manager",
  "website-motion": "creative-director" };

const person = (id: string, name: string, role: string) =>
  ({ userId: id, name, role }) as MarketingSigner;

async function seatOf(kit: HostKit, key: string): Promise<Seat> {
  const p = kit.people().find((x) => x.key === key);
  if (!p) throw new Error(`no person ${key}`);
  const s = kit.signIn(p);
  if (!s.ok) throw new Error(s.message);
  const r = await kit.ports.identity.current(s.session);
  if (!r.ok) throw new Error(r.message);
  return { session: s.session, signer: r.signer, client: r.client,
    reader: r.signer.role === "operator" ? "operator" : "client" };
}

/** Puts the signed-off documents a website build needs on the job. */
export async function seedNeeds(kit: HostKit, job: string) {
  for (const [i, a] of NEEDS.entries()) {
    const f = loadFixture(a);
    const { release: _r, ...base } = f["envelope"] as { release?: unknown };
    const envelope = { ...base, client: CLIENT, version: 20 + i,
      status: "signed-off", signOff: { by: SIGNER[a] ?? "operations-manager",
        date: "2027-07-01" },
      ...(ASKED.includes(a) ? { clientApproval: { name: "Noor Owner",
        role: "client-owner", date: "2027-07-01", proof: "chat" } } : {}) };
    const r = await kit.ports.store.create(CLIENT, "document", { client:
      CLIENT, jobNumber: job, envelope, body: f["body"] } as never);
    if (!r.ok) throw new Error(`${a}: ${r.message}`);
  }
}

/** The world: the kit, the seats, the job and the sign-up order. */
export async function jobWorld() {
  process.env["MARKETING_SIGNUP_DEMO_TIERS"] = "1";
  const folder = mkdtempSync(path.join(tmpdir(), "web-delivery-"));
  mkdirSync(folder, { recursive: true });
  writeFileSync(path.join(folder, "decisions.json"), JSON.stringify({
    client: CLIENT, people: {
      owner: person("u-owner-9", "Noor Owner", "client-owner"),
      member: person("u-member-3", "Sami Member", "client-member") } }));
  process.env["MARKETING_RUN_FOLDER"] = folder;
  const kit = await hostKit();
  const at = new Date().toISOString();
  const s = kit.ports.store;
  await s.create(OPERATOR, "client-number", { client: OPERATOR, n: 12,
    owner: CLIENT, at });
  await s.create(CLIENT, "client-file", { client: CLIENT,
    number: "C-0012", strict: true, createdAt: at });
  await s.create(CLIENT, "signup-account", { client: CLIENT,
    business: "Kestrel Bakery", email: "owner@kestrel.example",
    mobile: "+971500000000", createdAt: at });
  const w = await world(kit);
  const chosen = await w.flow.choose(CLIENT, "lean", "website");
  if (!chosen.ok) throw new Error(chosen.message);
  const orderId = marketingMonthOrderId(CLIENT, new Date().toISOString()
    .slice(0, 7));
  const j = await marketingOpenJob({ store: s, now: () =>
    new Date().toISOString() }, { client: CLIENT, kind: "website",
    title: "Kestrel Bakery website", order: orderId,
    by: { kind: "agent", id: "account-manager" } });
  if (!j.ok) throw new Error(j.message);
  await seedNeeds(kit, j.job.number);
  return { kit, w, orderId, job: j.job.number,
    owner: await seatOf(kit, "owner"), member: await seatOf(kit, "member"),
    operator: await seatOf(kit, "operator") };
}

// The host on PostgreSQL and an object store: the production host of
// `packages/host-prod`, opened from its configuration file. The only
// file of the application that knows what that host is. Loaded by
// file address like host-file.ts, so the bundler never reads the
// workspace packages.
import { readFileSync } from "node:fs";
import {
  buildHost, formRequest, hostServices, OWNER, parseConfig, pgRecords,
  type HostDeps, type ProdHost,
} from "@payroll/marketing-host-prod";
import { watchAppLostRulings }
  from "@payroll/marketing-host-prod/order-words";
import { MarketingSigner } from "@payroll/contract";
import type { DevPerson, HostKit } from "./kit";
import { connectDriver } from "./connect";
import { useHostRecords } from "./host-records";
import { withEvidence } from "./visual-evidence";

/** What a caller may give besides the file: tests give scripted seams,
 * the running application gives the payment call-back it will apply. */
export type ProdOptions = Omit<HostDeps, "callback"> & {
  callback?: (body: string, signature: string) =>
  Promise<{ ok: boolean }>;
};

const OPERATOR: DevPerson = { key: "operator", client: null,
  signer: { userId: "u-operator", name: "Operator",
    role: "operator" } as MarketingSigner };

/** The product's one composition over the host, as the pages use it. */
function servicesOf(host: ProdHost) {
  const s = hostServices(host);
  return { queue: s.queue, switches: s.switches, setup: s.setup,
    intake: s.intake, changes: s.changes };
}

/** The kit of an opened production host. */
export function kitOf(host: ProdHost): HostKit {
  const records = pgRecords(host.db, () => host.time.iso());
  useHostRecords(records);
  watchAppLostRulings(host.ports,
    process.env["MARKETING_OPERATOR_CLIENT"]);
  return {
    ports: withEvidence(host.ports),
    capabilities: { billing: host.capabilities.billing,
      adapter: host.capabilities.adapter, link: host.capabilities.link,
      run: host.capabilities.run },
    services: servicesOf(host),
    signIn: (p) => {
      const s = host.test.identity.signIn(p.signer, p.client);
      return s.ok ? { ok: true, session: s.session }
        : { ok: false, message: s.message };
    },
    signOut: (s) => { host.test.identity.signOut(s); },
    // the operator alone is a person the form may offer; a client's
    // people come in through the sign-in provider
    people: () => [OPERATOR],
    // the notes of a run live with the worker's records, not here
    notes: () => [],
    connect: connectDriver({ signIns: host.built.signIn, owner: OWNER,
      cap: host.capabilities.link, now: () => new Date().toISOString(),
      unlink: (c, p) => host.ports.connector.unlink(
        host.capabilities.link, c, p as never) as never,
      why: (id) => host.report().parts.find((p) =>
        p.id === `connector:${id}`)?.note ?? null }),
    prod: host,
    // the forms of client sites hosted elsewhere post here
    forms: (req, site, form) => formRequest(host, req, site, form),
    records,
    close: () => { useHostRecords(undefined); return host.close(); },
  };
}

/** Opens the host that the file describes; says plainly why not. */
export async function openProdKit(file: string, o: ProdOptions = {}):
Promise<HostKit | { error: string }> {
  let raw: unknown;
  try { raw = JSON.parse(readFileSync(file, "utf8")); }
  catch (e) { return { error: `the host configuration "${file}" cannot `
    + `be read: ${(e as Error).message}` }; }
  const c = parseConfig(raw);
  if (!c.ok) return { error: `the host configuration: ${c.message}` };
  const r = await buildHost(c.config, { ...o,
    migrate: o.migrate ?? false });
  if (!r.ok) return { error: `${r.code}: ${r.message}` };
  return kitOf(r.host);
}

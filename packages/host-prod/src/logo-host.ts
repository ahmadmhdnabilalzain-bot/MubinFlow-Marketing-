// The real logo makers on this host (5be): each order works in its own
// folder under the jobs root, is given the fact sheet from the client's
// intake and the rivals they uploaded, and publishes into the host's
// records, where the client's screen reads it.
import path from "node:path";
import { pathToFileURL } from "node:url";
import { marketingChatKey, marketingClientLine }
  from "@payroll/contract";
import { logoEvents, queueClientMessage, type LogoMakers,
  type ServiceRecords } from "@payroll/marketing-worker-service";
import type { ProdHost } from "./build";
import { logoSheet } from "./logo-sheet";
import { serviceHost } from "./service-host";

const lib = (f: string) => import(pathToFileURL(path.resolve(
  import.meta.dirname, "../../../tools/lib", f)).href);

type Chat = { floor?: Record<string, { value: string }>; sector?: string;
  confirmedAt?: string; uploads?: { name: string; ref: string;
    field?: string }[] };

export async function sheetOfIntake(h: ProdHost, client: string) {
  const c = await h.ports.store.get(client, "intake-chat",
    marketingChatKey(client, "logo-identity"));
  const st = (c.ok ? c.record : {}) as unknown as Chat;
  const { languagesAsked } = await lib("social-languages.mjs");
  const made = logoSheet({ floor: Object.fromEntries(Object.entries(
    st.floor ?? {}).map(([k, v]) => [k, v.value])), sector: st.sector,
  confirmedAt: st.confirmedAt }, languagesAsked);
  if (!made.ok) return made;
  const rivals = await Promise.all((st.uploads ?? [])
    .filter((u) => u.field === "rivalLogos").map(async (u) => {
      const got = await h.ports.files.read(client, u.ref);
      if (!got.ok) {
        throw new Error(`rival logo ${u.name}: ${got.message}`);
      }
      return { name: u.name, bytes: got.bytes };
    }));
  return { ...made, rivals };
}

/** Asks the client, on their message thread, for the facts the kit
 * still needs; once for each set of facts. */
async function askForFacts(h: ProdHost, records: ServiceRecords,
  client: string, order: string, missing: string[]) {
  const names = missing.map((m) => marketingClientLine(
    `order.fact.${m.toLowerCase().replaceAll(" ", "-")}`));
  const line = marketingClientLine("order.need-facts", {
    items: names.map((n) => n.en).join(", ") });
  await queueClientMessage({ host: serviceHost(h), records }, { client,
    key: `logo/${order}/facts/${missing.join("+")}`, kind: "question",
    at: h.time.iso(), ...line });
}

export async function hostLogoMakers(h: ProdHost, records: ServiceRecords,
  jobsRoot: string): Promise<LogoMakers> {
  const { hostMakers } = await lib("logo-host-makers.mjs");
  const { orderPorts } = await lib("logo-ports-order.mjs");
  const events = logoEvents(records);
  return hostMakers({ records, root: path.join(jobsRoot, "logo"),
    events: (c: string, o: string) => events.list(c, o),
    sheetOf: async (c: string, o: string) => {
      const made = await sheetOfIntake(h, c);
      if (!made.ok) await askForFacts(h, records, c, o, made.missing);
      return made;
    },
    ports: (dir: string, x: { brief: object; sheet: object;
      order: string }) => orderPorts({ dir, job: `logo-${x.order}`,
      brief: x.brief, sheet: x.sheet }) }) as LogoMakers;
}

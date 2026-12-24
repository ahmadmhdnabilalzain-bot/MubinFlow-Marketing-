// The real logo makers on this host (5be): each order works in its own
// folder under the jobs root, is given the fact sheet from the client's
// intake and the rivals they uploaded, and publishes into the host's
// records, where the client's screen reads it.
import path from "node:path";
import { pathToFileURL } from "node:url";
import { marketingChatKey } from "@payroll/contract";
import { logoEvents, type LogoMakers, type ServiceRecords }
  from "@payroll/marketing-worker-service";
import type { ProdHost } from "./build";
import { logoSheet } from "./logo-sheet";

const lib = (f: string) => import(pathToFileURL(path.resolve(
  import.meta.dirname, "../../../tools/lib", f)).href);

type Chat = { floor?: Record<string, { value: string }>; sector?: string;
  confirmedAt?: string; uploads?: { name: string; ref: string;
    field?: string }[] };

export async function sheetOfIntake(h: ProdHost, client: string) {
  const c = await h.ports.store.get(client, "intake-chat",
    marketingChatKey(client, "logo-identity"));
  const st = (c.ok ? c.record : {}) as unknown as Chat;
  const made = logoSheet({ floor: Object.fromEntries(Object.entries(
    st.floor ?? {}).map(([k, v]) => [k, v.value])), sector: st.sector,
  confirmedAt: st.confirmedAt });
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

export async function hostLogoMakers(h: ProdHost, records: ServiceRecords,
  jobsRoot: string): Promise<LogoMakers> {
  const { hostMakers } = await lib("logo-host-makers.mjs");
  const { orderPorts } = await lib("logo-ports-order.mjs");
  const events = logoEvents(records);
  return hostMakers({ records, root: path.join(jobsRoot, "logo"),
    events: (c: string, o: string) => events.list(c, o),
    sheetOf: (c: string) => sheetOfIntake(h, c),
    ports: (dir: string, x: { brief: object; sheet: object;
      order: string }) => orderPorts({ dir, job: `logo-${x.order}`,
      brief: x.brief, sheet: x.sheet }) }) as LogoMakers;
}

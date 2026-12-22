// What the runner does with a built site of a job: its document is
// filed for the client's review (WL-11), and a build that still differs
// from the approved picture after its repairs is told to our team, once
// (LEDGER 4qh).
import { marketingSaveVersion } from "@payroll/marketing/marketing";
import type { ProdHost } from "./build";

type Doc = { envelope: object; body: object };

export async function saveBuild(h: ProdHost, client: string, job: string,
  doc: Doc): Promise<void> {
  await marketingSaveVersion({ store: h.ports.store,
    now: h.time.iso } as never, { kind: "agent", id: "web-developer" },
  { client, jobNumber: job, envelope: { ...doc.envelope, client },
    body: doc.body });
}

export async function tellDiffers(h: Pick<ProdHost, "db" | "ports" |
  "time">, client: string, job: string, why: string): Promise<void> {
  const first = await h.db.query("insert into host_kv values "
    + "('runner-held', $1, '1', $2) on conflict (area, key) do nothing "
    + "returning key", [`match:${client}:${job}:${why}`, h.time.iso()]);
  if (first.rows.length === 0) return;
  console.warn(`build differs for ${client} ${job}: ${why}`);
  await h.ports.notify.put(client, { to: { kind: "operator" },
    kind: "to-read", refersTo: ["build-differs", job.toLowerCase()] });
}

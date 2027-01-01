// Seeds the made-up clients of the host smoke run (tools/host-smoke.mjs)
// in an empty database, each with its one website job, numbered as given
// (`client=C-0001-J001`). Needs DATABASE_URL; the migrations have run.
import { connectPg, openPgHost } from "@payroll/marketing-host-pg";
import { pgSessionStore } from "../src/sessions";

const url = process.env["DATABASE_URL"];
if (!url) throw new Error("DATABASE_URL is not set");
const db = await connectPg(url, { max: 2 });
const opened = await openPgHost(db, { sessions: pgSessionStore(db) });
if (!opened.ok) throw new Error(opened.message);
const at = new Date().toISOString();
const store = opened.host.ports.store;
const must = (r: { ok: boolean; message?: string }) => {
  if (!r.ok) throw new Error(r.message);
};
for (const pair of process.argv.slice(2)) {
  const [client, number] = pair.split("=") as [string, string];
  must(await store.create(client, "signup-account", { client,
    business: "Made-up business", email: `${client}@example.test`,
    createdAt: at }));
  must(await store.create(client, "client-file", { client,
    number: number.split("-J")[0]!, strict: false, createdAt: at }));
  must(await store.create(client, "job", { client, number, n: 1,
    kind: "website", title: "Website", revisionRounds: 2,
    openedBy: { kind: "client", id: "made-up" }, openedAt: at }));
}
await db.close();

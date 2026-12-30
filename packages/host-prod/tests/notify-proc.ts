// One process of the two-process notice test: the production host built on
// a database kept in a folder; `put` puts one notice, `list` reads them.
import { PGlite } from "@electric-sql/pglite";
import { pgliteRunner } from "@payroll/marketing-host-pg";
import { buildHost, parseConfig } from "../src";

async function main(dir: string, what: string) {
  const pg = await PGlite.create(dir);
  const db = pgliteRunner(pg as never);
  const config = parseConfig({ secrets: {}, connectors: {
    x: { on: false }, meta: { on: false }, tiktok: { on: false },
    youtube: { on: false } }, vendors: { stripe: { on: false } },
  notifier: { kind: "scripted" } } as never);
  if (!config.ok) throw new Error(config.message);
  const built = await buildHost(config.config, { db,
    env: { MARKETING_SECRETS_KEY: "0123456789abcdef".repeat(4) } });
  if (!built.ok) throw new Error(built.message);
  const h = built.host;
  if (what === "put") {
    const r = await h.ports.notify.put("demo-bakery", {
      to: { kind: "operator" },
      kind: "to-read", refersTo: ["team-queue", "row", "picture j-3"],
      idempotencyKey: "one-row-key" });
    if (!r.ok) throw new Error(r.message);
    console.log(String(r.duplicate));
  } else {
    const r = await h.ports.notify.list("demo-bakery", { kind: "operator" });
    if (!r.ok) throw new Error(r.message);
    console.log(r.items.map((i) => i.refersTo.join(",")).join(";"));
  }
  await pg.close();
}

main(process.argv[2]!, process.argv[3]!).then(() => process.exit(0))
  .catch((e) => { console.error(e); process.exit(1); });

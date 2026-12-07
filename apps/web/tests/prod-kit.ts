// What the tests of the production host share: an in-process
// PostgreSQL, a configuration written to a file (as a deployment
// writes it), and the application's kit opened from it. Nothing here
// makes a live call; the variables are made-up values.
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgliteRunner, type SqlRunner } from "@payroll/marketing-host-pg";
import { openProdKit, type ProdOptions } from "../src/server/host-prod";

export const ENV = { MARKETING_SECRETS_KEY: "0123456789abcdef".repeat(4),
  META_APP_ID: "meta-app-id-0001", META_APP_SECRET: "meta-app-secret-1",
  STRIPE_KEY: "sk_test_0001", HOOK: "whsec_0001" };

export const CONFIG = {
  secrets: { "meta-id": "META_APP_ID", "meta-secret": "META_APP_SECRET",
    "stripe-key": "STRIPE_KEY", "hook": "HOOK" },
  connectors: { meta: { on: true, app: { idSecret: "meta-id",
    secretSecret: "meta-secret" } }, tiktok: { on: false } },
  vendors: { stripe: { on: true, keySecret: "stripe-key",
    webhookSecret: "hook" } },
  notifier: { kind: "scripted" },
};

export async function freshDb(): Promise<SqlRunner> {
  return pgliteRunner(await PGlite.create() as never);
}

/** The kit of a production host on a fresh database. */
export async function prodKit(o: ProdOptions = {}, config: object = CONFIG) {
  const file = path.join(mkdtempSync(path.join(tmpdir(), "prod-")),
    "host.json");
  writeFileSync(file, JSON.stringify(config));
  const db = await freshDb();
  const k = await openProdKit(file, { db, env: ENV, migrate: true, ...o });
  if ("error" in k) throw new Error(k.error);
  return { kit: k, db };
}

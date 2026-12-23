// The migrations, in order: the host's own schema (records, leases,
// audit, files, ids), the queue's, this package's, then the row-level
// rules that keep each client apart. One command applies them all and
// is safe to run again, and safe to run from two processes at once.
import { readFile, readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { migrate as migrateHost, type SqlRunner }
  from "@payroll/marketing-host-pg";
import { applyIsolation, migrateQueue } from "@payroll/marketing-queue";

const OWN = fileURLToPath(new URL("../sql/", import.meta.url));

export type Migrated = { host: string[]; queue: string[]; own: string[];
  isolated: string[] };

async function migrateOwn(db: SqlRunner, at: () => string):
Promise<string[]> {
  const names = (await readdir(OWN)).filter((n) => /^\d+_.+\.sql$/
    .test(n)).sort();
  return db.transaction(async (tx) => {
    // the lock first: two at once must not both make the table
    await tx.query("select pg_advisory_xact_lock(7102)");
    await tx.exec("create table if not exists host_migrations ("
      + "name text primary key, applied_at text not null)");
    const done = new Set((await tx.query("select name from "
      + "host_migrations")).rows.map((r) => String(r.name)));
    const applied: string[] = [];
    for (const n of names.filter((x) => !done.has(x))) {
      await tx.exec(await readFile(`${OWN}${n}`, "utf8"));
      await tx.query("insert into host_migrations values ($1, $2)",
        [n, at()]);
      applied.push(n);
    }
    return applied;
  });
}

/** The operator role reads the vendors' counters (they hold no
 * client's rows) and writes the host's own small tables. */
async function grantOperator(db: SqlRunner): Promise<void> {
  await db.transaction(async (tx) => {
    for (const t of ["vendor_limits", "vendor_usage", "vendor_slow"]) {
      await tx.exec(`grant select on ${t} to marketing_operator`);
    }
    await tx.exec("grant select, insert, update, delete on host_kv to "
      + "marketing_operator");
  });
}

/** Applies everything not yet applied; says what it applied. */
export async function migrateAll(db: SqlRunner,
  o: { isolation?: boolean; at?: () => string } = {}): Promise<Migrated> {
  const at = o.at ?? (() => new Date().toISOString()); // the command
  // line has no clock of its own to inject
  const host = await migrateHost(db, at);
  const queue = await migrateQueue(db, at);
  const own = await migrateOwn(db, at);
  const isolated = o.isolation === false ? [] : await applyIsolation(db);
  if (isolated.length > 0) await grantOperator(db);
  return { host, queue, own, isolated };
}

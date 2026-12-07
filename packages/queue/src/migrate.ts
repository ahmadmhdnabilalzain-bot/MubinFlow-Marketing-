// The queue's schema: plain SQL files, applied in order, each once,
// with a table of its own saying which. It is the host's runner and
// the host's tables beside it; nothing here changes the host's files.
import { readdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import type { SqlRunner } from "@payroll/marketing-host-pg";

const DIR = fileURLToPath(new URL("../sql/", import.meta.url));

/** Applies the files not yet applied; says which it applied. */
export async function migrateQueue(db: SqlRunner, at: () => string,
  dir = DIR): Promise<string[]> {
  const names = (await readdir(dir)).filter((n) => /^\d+_.+\.sql$/.test(n))
    .sort();
  return db.transaction(async (tx) => {
    await tx.exec("create table if not exists queue_migrations ("
      + "name text primary key, applied_at text not null)");
    await tx.query("select pg_advisory_xact_lock(7101)");
    const done = new Set((await tx.query("select name from "
      + "queue_migrations")).rows.map((r) => String(r.name)));
    const applied: string[] = [];
    for (const name of names) {
      if (done.has(name)) continue;
      await tx.exec(await readFile(`${dir}${name}`, "utf8"));
      await tx.query("insert into queue_migrations values ($1, $2)",
        [name, at()]);
      applied.push(name);
    }
    return applied;
  });
}

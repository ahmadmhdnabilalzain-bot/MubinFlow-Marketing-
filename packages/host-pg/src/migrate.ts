// The schema: plain SQL files, applied in order, each once. A table
// says which have been applied. Two processes starting together wait
// for each other, so a file is never applied twice.
import { readdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { acrossClients } from "./scope";
import { Rollback, type SqlRunner } from "./sql";
import { S } from "./stmts";

const DIR = fileURLToPath(new URL("../sql/", import.meta.url));

/** The schema files, in the order they are applied. */
export async function schemaFiles(dir = DIR):
Promise<{ name: string; script: string }[]> {
  const names = (await readdir(dir)).filter((n) => /^\d+_.+\.sql$/.test(n))
    .sort();
  return Promise.all(names.map(async (name) =>
    ({ name, script: await readFile(`${dir}${name}`, "utf8") })));
}

/** Applies the files not yet applied; says which it applied. */
export async function migrate(db: SqlRunner, at: () => string,
  dir = DIR): Promise<string[]> {
  const files = await schemaFiles(dir);
  return db.transaction(async (tx) => {
    const wide = acrossClients(tx);
    // the lock first: two at once must not both make the table
    await wide.run(S.migrationsLock);
    await wide.run(S.migrationsMake);
    const done = new Set((await wide.run(S.migrationsDone)).rows
      .map((r) => String(r.name)));
    const applied: string[] = [];
    for (const f of files) {
      if (done.has(f.name)) continue;
      await tx.exec(f.script);
      await wide.run(S.migrationsMark, f.name, at());
      applied.push(f.name);
    }
    return applied;
  }).catch((e) => {
    if (e instanceof Rollback) return [];
    throw e;
  });
}

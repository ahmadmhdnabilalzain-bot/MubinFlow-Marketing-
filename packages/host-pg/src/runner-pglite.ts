// The in-process PostgreSQL (PGlite) as a runner: for tests and for
// small hosts. One connection, so statements run one at a time; the
// true concurrency of several connections is proved by the live proof.
import { Rollback, type SqlRows, type SqlRunner } from "./sql";

/** The part of a PGlite instance the runner uses. */
export interface PgLiteLike {
  query(text: string, params?: unknown[]): Promise<SqlRows>;
  exec(script: string): Promise<unknown>;
  close(): Promise<void>;
  transaction<T>(fn: (tx: {
    query(text: string, params?: unknown[]): Promise<SqlRows>;
    exec(script: string): Promise<unknown>;
    rollback(): Promise<void>;
  }) => Promise<T>): Promise<T>;
}

/** Wraps a PGlite instance. */
export function pgliteRunner(db: PgLiteLike): SqlRunner {
  return {
    query: (text, params) => db.query(text, params ?? []),
    exec: async (script) => { await db.exec(script); },
    close: () => db.close(),
    transaction: (fn) => db.transaction(async (tx) => {
      try {
        return await fn({
          query: (text, params) => tx.query(text, params ?? []),
          exec: async (script) => { await tx.exec(script); } });
      } catch (e) {
        if (!(e instanceof Rollback)) throw e;
        await tx.rollback();
        return e.value;
      }
    }),
  };
}

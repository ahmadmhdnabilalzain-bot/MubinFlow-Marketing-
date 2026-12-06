// The in-process PostgreSQL (PGlite) as a runner: for tests and for
// small hosts. It has one connection, so a transaction holds the whole
// database until it ends. A statement or transaction begun from inside
// a running transaction (a service that, inside a Store step, appends
// to the audit) therefore joins that transaction, as a savepoint,
// instead of waiting for it for ever. Two connections do not do this:
// the audit entry is then its own, and stays if the step is undone. The
// live proof, on real connections, shows that form.
import { AsyncLocalStorage } from "node:async_hooks";
import {
  Rollback, type SqlQuery, type SqlRows, type SqlRunner,
} from "./sql";

type Tx = SqlQuery & { rollback(): Promise<void> };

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
  const open = new AsyncLocalStorage<SqlQuery>();
  let saves = 0;
  const here = (): SqlQuery => open.getStore() ?? {
    query: (text, params) => db.query(text, params ?? []),
    exec: async (script) => { await db.exec(script); } };
  const nested = async <T>(tx: SqlQuery, fn: (t: SqlQuery) => Promise<T>) => {
    const name = `s${saves++}`;
    await tx.query(`savepoint ${name}`);
    try {
      const out = await fn(tx);
      await tx.query(`release savepoint ${name}`);
      return out;
    } catch (e) {
      await tx.query(`rollback to savepoint ${name}`);
      await tx.query(`release savepoint ${name}`);
      if (e instanceof Rollback) return e.value as T;
      throw e;
    }
  };
  return {
    query: (text, params) => here().query(text, params),
    exec: (script) => here().exec(script),
    close: () => db.close(),
    transaction: async <T>(fn: (tx: SqlQuery) => Promise<T>) => {
      const joined = open.getStore();
      if (joined) return nested(joined, fn);
      return db.transaction(async (raw) => {
        const tx: Tx = { rollback: () => raw.rollback(),
          query: (text, params) => raw.query(text, params ?? []),
          exec: async (script) => { await raw.exec(script); } };
        try {
          return await open.run(tx, () => fn(tx));
        } catch (e) {
          if (!(e instanceof Rollback)) throw e;
          await tx.rollback();
          return e.value as T;
        }
      });
    },
  };
}

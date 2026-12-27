// A real PostgreSQL, through a pool of connections (the `pg` package,
// MIT). A transaction holds one connection from BEGIN to the end.
import { Rollback, type SqlQuery, type SqlRows, type SqlRunner } from "./sql";

/** The part of a `pg` connection the runner uses. */
export interface PgClientLike {
  query(text: string, params?: unknown[]): Promise<SqlRows>;
  release(error?: Error | boolean): void;
}

/** The part of a `pg` pool the runner uses. */
export interface PgPoolLike {
  query(text: string, params?: unknown[]): Promise<SqlRows>;
  connect(): Promise<PgClientLike>;
  end(): Promise<void>;
}

/** A driver takes a byte array as a Buffer. */
const prepared = (params: unknown[] = []) => params.map((p) =>
  p instanceof Uint8Array && !Buffer.isBuffer(p) ? Buffer.from(p) : p);

/** Wraps a pool. */
export function pgRunner(pool: PgPoolLike): SqlRunner {
  return {
    query: (text, params) => pool.query(text, prepared(params)),
    exec: async (script) => { await pool.query(script); },
    close: () => pool.end(),
    transaction: async <T>(fn: (tx: SqlQuery) => Promise<T>) => {
      const c = await pool.connect();
      let broken: unknown;
      try {
        await c.query("begin");
        const tx: SqlQuery = {
          query: (text, params) => c.query(text, prepared(params)),
          exec: async (script) => { await c.query(script); } };
        try {
          const out = await fn(tx);
          await c.query("commit");
          return out;
        } catch (e) {
          await c.query("rollback").catch((r) => { broken = r; });
          if (e instanceof Rollback) return e.value as T;
          throw e;
        }
      } finally {
        c.release(broken as Error | undefined);
      }
    },
  };
}

/** A connection the database drops (a restart) says so on its
 * connection and on the pool; unheard, either ends the process. It is
 * said loudly, once: the pool drops the connection, the call that used
 * it fails, and the next call connects again. */
function heard(pool: {
  on(event: string, hear: (x: any) => void): unknown;
}): void {
  const said = new WeakSet<Error>();
  const lost = (e: Error) => {
    if (said.has(e)) return;
    said.add(e);
    console.error(`[database] connection lost: ${e.message}; `
      + "the next call connects again");
  };
  pool.on("error", lost);
  pool.on("connect", (c: { on(e: string, f: typeof lost): unknown }) =>
    c.on("error", lost));
}

/** Opens a pool on a connection string taken from the environment.
 * `searchPath` puts every connection in one schema (the live proof
 * gives each test its own). The pool needs two connections at least:
 * a Store step may call the audit while its transaction is open. */
export async function connectPg(connectionString: string,
  o: { max?: number; searchPath?: string } = {}): Promise<SqlRunner> {
  const { default: pg } = await import("pg");
  const pool = new pg.Pool({ connectionString, max: o.max ?? 10,
    ...(o.searchPath ? { options: `-c search_path=${o.searchPath}` } : {}),
  });
  heard(pool);
  return pgRunner(pool as unknown as PgPoolLike);
}

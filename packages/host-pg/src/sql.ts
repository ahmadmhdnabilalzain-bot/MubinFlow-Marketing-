// The one small interface through which this package runs SQL. Tests
// serve it with an in-process PostgreSQL; a real host and the live
// proof serve it with connections. Nothing else here speaks to a
// database.

/** What a query gives back. */
export type SqlRows = { rows: Record<string, unknown>[] };

/** Runs statements; inside a transaction every call shares it. */
export interface SqlQuery {
  query(text: string, params?: unknown[]): Promise<SqlRows>;
  /** Runs a script of several statements, with no parameters. */
  exec(script: string): Promise<void>;
}

/** Thrown inside a transaction to undo it and hand `value` back. */
export class Rollback<T> {
  constructor(readonly value: T) {}
}

/** A database: one-off statements and whole transactions. */
export interface SqlRunner extends SqlQuery {
  /** Runs `fn` in one transaction. It commits if `fn` returns; it
   * rolls back, and rethrows, if `fn` throws; it rolls back and
   * answers the value if `fn` throws a `Rollback`. */
  transaction<T>(fn: (tx: SqlQuery) => Promise<T>): Promise<T>;
  /** Lets go of what the runner holds. */
  close(): Promise<void>;
}

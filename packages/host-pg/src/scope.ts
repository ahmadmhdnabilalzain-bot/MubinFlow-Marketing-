// A client's rows are apart by construction: a statement for a client
// is run only through `forClient`, which puts the client first among
// the parameters, whatever the caller passes. A caller has no way to
// run a client statement without one, or with a different one; the
// statements that look across clients are run through `acrossClients`
// and are few and named (see stmts.ts).
import { MarketingClientId } from "@payroll/contract";
import type { SqlQuery, SqlRows } from "./sql";
import type { Stmt } from "./stmts";

/** A connection bound to one client. */
export interface ClientDb {
  readonly client: string;
  run(stmt: Stmt<"client" | "lock">, ...params: unknown[]):
  Promise<SqlRows>;
}

/** A connection for the statements that look across clients. */
export interface WideDb {
  run(stmt: Stmt<"operator" | "global">, ...params: unknown[]):
  Promise<SqlRows>;
}

/** Binds a connection to one client; throws for anything that is not
 * a client id, so a statement with no client is never made. */
export function forClient(q: SqlQuery, client: unknown): ClientDb {
  if (typeof client !== "string"
    || !MarketingClientId.safeParse(client).success) {
    throw new Error("a statement needs a client");
  }
  return {
    client,
    run: (stmt, ...params) => {
      if (stmt.kind !== "client" && stmt.kind !== "lock") {
        throw new Error(`${stmt.name} is not a client statement`);
      }
      return q.query(stmt.sql, [client, ...params]);
    },
  };
}

/** A connection for the operator's and the schema's own statements. */
export function acrossClients(q: SqlQuery): WideDb {
  return {
    run: (stmt, ...params) => {
      if (stmt.kind !== "operator" && stmt.kind !== "global") {
        throw new Error(`${stmt.name} needs a client`);
      }
      return q.query(stmt.sql, params);
    },
  };
}

// Each client apart, enforced by the database. Every table that holds a
// client's rows gets a row-level rule: a session in the role
// `marketing_app` sees and writes only the rows of the client it has
// bound (`app.client`), whatever its statements say. The role
// `marketing_operator` sees every client, for the operator's views and
// the workers, which act for all. The host connects its application
// pool as `marketing_app` (a login role it is given by the deployment);
// `asClient` is how a handler's statements run for one client.
//
// The binding is set by the code that opens the session, so the rule
// is as strong as that code: a statement that is not the host's own
// (an injected one) could set the binding again. Nothing the product
// writes lets a client's text reach a statement as SQL.
import { MarketingClientId } from "@payroll/contract";
import type { SqlQuery, SqlRunner } from "@payroll/marketing-host-pg";

/** The tables with a `client` column, the host's and the queue's. */
export const CLIENT_TABLES = ["records", "run_leases", "files",
  "file_pieces", "audit_entries", "audit_heads", "queue_units",
  "queue_client_turns", "client_budgets", "budget_spend"] as const;

const ROLES = ["marketing_app", "marketing_operator"];

/** Turns the rules on for every client table that exists, and gives the
 * two roles their rights. Safe to run again. */
export async function applyIsolation(db: SqlRunner): Promise<string[]> {
  return db.transaction(async (tx) => {
    for (const r of ROLES) {
      await tx.exec(`do $$ begin if not exists (select from pg_roles `
        + `where rolname = '${r}') then create role ${r} nologin; `
        + `end if; end $$`);
    }
    const schema = String((await tx.query("select current_schema() s"))
      .rows[0]!.s);
    for (const r of ROLES) {
      await tx.exec(`grant usage on schema ${schema} to ${r}`);
    }
    const done: string[] = [];
    for (const t of CLIENT_TABLES) {
      const has = await tx.query("select to_regclass($1) r", [t]);
      if (!has.rows[0]!.r) continue;
      await protect(tx, t);
      done.push(t);
    }
    return done;
  });
}

async function protect(tx: SqlQuery, t: string): Promise<void> {
  await tx.exec(`alter table ${t} enable row level security`);
  for (const [p, role, rule] of [
    ["client_rows", "marketing_app", "client = nullif(current_setting("
      + "'app.client', true), '')"],
    ["operator_rows", "marketing_operator", "true"]] as const) {
    await tx.exec(`drop policy if exists ${p} on ${t}`);
    await tx.exec(`create policy ${p} on ${t} for all to ${role} using `
      + `(${rule}) with check (${rule})`);
    await tx.exec(`grant select, insert, update, delete on ${t} to ${role}`);
  }
}

/** Runs `fn` as one client: a transaction in the app role with the
 * client bound for its length. */
export async function asClient<T>(db: SqlRunner, client: string,
  fn: (tx: SqlQuery) => Promise<T>): Promise<T> {
  if (!MarketingClientId.safeParse(client).success) {
    throw new Error("a statement needs a client");
  }
  return db.transaction(async (tx) => {
    await tx.exec("set local role marketing_app");
    await tx.query("select set_config('app.client', $1, true)", [client]);
    return fn(tx);
  });
}

/** Runs `fn` as the operator: every client's rows, in the operator
 * role. */
export async function asOperator<T>(db: SqlRunner,
  fn: (tx: SqlQuery) => Promise<T>): Promise<T> {
  return db.transaction(async (tx) => {
    await tx.exec("set local role marketing_operator");
    return fn(tx);
  });
}

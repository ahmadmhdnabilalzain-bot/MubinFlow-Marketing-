// A budget for each client and day (Gulf date), in millionths of a US
// dollar. A run reserves its ceiling before it starts; a run that
// would pass the budget does not start and waits for the operator.
import type { SqlRunner } from "@payroll/marketing-host-pg";

/** The budget used for a client with none of its own: a setting with
 * its basis written beside it, not a vendor's figure. */
export const DEFAULT_DAILY_MICROS = 20_000_000;

export async function setBudget(db: SqlRunner, client: string,
  micros: number) {
  await db.query("insert into client_budgets values ($1, $2) on conflict "
    + "(client) do update set daily_micros = excluded.daily_micros",
  [client, micros]);
}

/** Reserves `ceiling` for the day; false when it would pass the
 * budget (nothing is taken then). */
export async function reserveBudget(db: SqlRunner, client: string,
  day: string, ceiling: number, fallback = DEFAULT_DAILY_MICROS):
Promise<boolean> {
  // One statement, no lock: the row for the day is created or raised
  // only when the new total stays inside the cap; two runs asking at
  // once meet on the row, and the second sees the first's total.
  const cap = "coalesce((select daily_micros from client_budgets "
    + "where client = $1), $4::bigint)";
  const r = await db.query("insert into budget_spend (client, day, "
    + "reserved, spent) select $1, $2, $3::bigint, 0 where $3::bigint <= "
    + `${cap} on conflict (client, day) do update set reserved = `
    + "budget_spend.reserved + $3::bigint where budget_spend.reserved + "
    + `budget_spend.spent + $3::bigint <= ${cap} returning client`,
  [client, day, ceiling, fallback]);
  return r.rows.length === 1;
}

/** Settles a run: the ceiling is let go, the real cost is spent. */
export async function settleBudget(db: SqlRunner, client: string,
  day: string, ceiling: number, actual: number) {
  await db.query("update budget_spend set reserved = greatest(reserved - "
    + "$3, 0), spent = spent + $4 where client = $1 and day = $2",
  [client, day, ceiling, actual]);
}

export type Spend = { client: string; day: string; reserved: number;
  spent: number; budget: number };

/** What a client has spent today against its budget. */
export async function spendOf(db: SqlRunner, client: string, day: string,
  fallback = DEFAULT_DAILY_MICROS): Promise<Spend> {
  const b = await db.query("select daily_micros from client_budgets where "
    + "client = $1", [client]);
  const s = await db.query("select reserved, spent from budget_spend "
    + "where client = $1 and day = $2", [client, day]);
  return { client, day, reserved: Number(s.rows[0]?.reserved ?? 0),
    spent: Number(s.rows[0]?.spent ?? 0),
    budget: Number(b.rows[0]?.daily_micros ?? fallback) };
}

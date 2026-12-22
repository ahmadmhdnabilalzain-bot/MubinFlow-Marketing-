// Spend for each client and day (Gulf date), in millionths of a US
// dollar. A run reserves what it expects to cost before it starts. The
// budget is the expected figure, never a stop (owner rule 4ys): a run
// that passes it still starts, and the health page reports the overrun.
import type { SqlRunner } from "@payroll/marketing-host-pg";

/** The expected daily spend for a client with none of its own. */
export const DEFAULT_DAILY_MICROS = 20_000_000;

export async function setBudget(db: SqlRunner, client: string,
  micros: number) {
  await db.query("insert into client_budgets values ($1, $2) on conflict "
    + "(client) do update set daily_micros = excluded.daily_micros",
  [client, micros]);
}

/** Reserves `ceiling` for the day, always. False says the day now
 * passes the expected figure, which is a flag and not a refusal. */
export async function reserveBudget(db: SqlRunner, client: string,
  day: string, ceiling: number, fallback = DEFAULT_DAILY_MICROS):
Promise<boolean> {
  // One statement, no lock: two runs asking at once meet on the row,
  // and the second sees the first's total.
  const cap = "coalesce((select daily_micros from client_budgets "
    + "where client = $1), $4::bigint)";
  const r = await db.query("insert into budget_spend (client, day, "
    + "reserved, spent) values ($1, $2, $3::bigint, 0) on conflict "
    + "(client, day) do update set reserved = budget_spend.reserved "
    + "+ $3::bigint returning budget_spend.reserved + "
    + `budget_spend.spent <= ${cap} as within`,
  [client, day, ceiling, fallback]);
  return r.rows[0]?.within === true;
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

// The working days of each service (org/working-days.json), shown to a
// client before paying. A service with none set cannot be paid for.
import { readFileSync } from "node:fs";

export type ServiceDays = { scriptApproval: number; firstPost: number };
export type DaysTable = Readonly<Record<string, ServiceDays>>;

const whole = (n: unknown): n is number =>
  typeof n === "number" && Number.isInteger(n) && n > 0;

/** org/working-days.json as a table; a null or malformed row is left
 * out, so it reads as not set. */
export function marketingDaysTableOf(json: unknown): DaysTable {
  const rows = (json as { services?: Record<string, unknown> } | null)
    ?.services ?? {};
  const out: Record<string, ServiceDays> = {};
  for (const [k, v] of Object.entries(rows)) {
    const d = v as Partial<ServiceDays> | null;
    if (d && whole(d.scriptApproval) && whole(d.firstPost)) {
      out[k] = { scriptApproval: d.scriptApproval,
        firstPost: d.firstPost };
    }
  }
  return Object.freeze(out);
}

/** The owner's file read into a table; a missing or unreadable file is
 * an empty table, so nothing can be paid. */
export function loadDaysTable(file: string): DaysTable {
  try {
    return marketingDaysTableOf(JSON.parse(readFileSync(file, "utf8")));
  } catch (e) {
    console.error(JSON.stringify({ event: "working-days-unread",
      error: e instanceof Error ? e.message : "failed" }));
    return {};
  }
}

export const marketingDaysOf = (t: DaysTable, service: string):
ServiceDays | null => (Object.hasOwn(t, service) ? t[service]! : null);

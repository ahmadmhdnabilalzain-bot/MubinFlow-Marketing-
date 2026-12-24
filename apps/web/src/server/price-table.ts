// The application's price table: org/prices.json, the one place a
// price is held (5ca), or the file a run names instead.
import path from "node:path";
import { loadDaysTable, loadPriceTable } from "@payroll/marketing-signup";

export const priceTable = () => loadPriceTable(
  process.env.MARKETING_PRICES_FILE
    ?? path.join(process.cwd(), "..", "..", "org", "prices.json"));

/** The working days a client is shown before paying. */
export const daysTable = () => loadDaysTable(
  process.env.MARKETING_WORKING_DAYS_FILE
    ?? path.join(process.cwd(), "..", "..", "org", "working-days.json"));

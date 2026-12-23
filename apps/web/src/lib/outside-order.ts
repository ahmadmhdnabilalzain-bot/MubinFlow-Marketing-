// What a client is told when they ask for something outside their
// order (LEDGER 4qy). Nobody prices it; it can be added as a new order.
// The Arabic is read from the gated store (LEDGER 4me).
import { marketingClientLine } from "@payroll/contract";

export const OUTSIDE_ORDER = marketingClientLine("outside.line");

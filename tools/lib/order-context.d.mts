type Order = Record<string, unknown> | null | undefined;
export function intakeOf(order: Order): Record<string, unknown>;
export function contextParts(order: Order, opts?: { rework?: boolean }):
Record<"ambition" | "suite" | "brief" | "study" | "talk" | "read"
  | "changes" | "amendments" | "history", string>;
export function orderContext(order: Order, opts?: { rework?: boolean }):
string;
export function orderContextProblems(order: Order): string[];
export function orderAsk<R extends { task: string }, T>(
  ask: (r: R) => T, orderFile?: string): (r: R) => T;

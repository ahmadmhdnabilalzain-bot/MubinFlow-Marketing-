// What every operation answers with: `ok: true` and its data, or a
// refusal with a code, a sentence for the client, and the next step
// (4ea: a failure ends in a retry, a second route or the triage seat,
// never in a dead end).
export type Next = "retry" | "second-route" | "triage" | "client";
export type Refusal = {
  readonly ok: false; readonly code: string; readonly message: string;
  readonly next: Next;
};
export type Ok<T extends object = object> = { readonly ok: true } & T;
export type Answer<T extends object = object> = Ok<T> | Refusal;

export function ok<T extends object>(data: T): Ok<T> {
  return { ok: true, ...data };
}
export function refuse(code: string, message: string, next: Next): Refusal {
  return { ok: false, code, message, next };
}

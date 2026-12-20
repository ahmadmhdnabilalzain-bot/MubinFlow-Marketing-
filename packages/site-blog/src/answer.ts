// The same answer shape the deploy package uses: `ok: true` and its
// data, or a refusal with a code, a sentence for the client and the
// next step (4ea: never a dead end).
import type { Answer, Next, Refusal } from "@payroll/marketing-site-deploy";

export type { Answer, Next, Refusal };
export type Ok<T extends object = object> = { readonly ok: true } & T;

export function ok<T extends object>(data: T): Ok<T> {
  return { ok: true, ...data };
}
export function refuse(code: string, message: string, next: Next): Refusal {
  return { ok: false, code, message, next };
}

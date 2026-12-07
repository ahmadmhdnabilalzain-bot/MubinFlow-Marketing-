// What every call of the package answers: a value, or a code and a
// plain message. A code is data a page can switch on.
export type Refused<C extends string = string> = {
  ok: false; code: C; message: string;
};
export type R<T extends object, C extends string = string> =
  ({ ok: true } & T) | Refused<C>;

export const refuse = <C extends string>(code: C, message: string):
Refused<C> => ({ ok: false, code, message });

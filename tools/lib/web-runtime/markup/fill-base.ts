// The shape of a block's content check (R2B): its props, or a reason.
export type Fill = { ok: true; props: Record<string, any> }
  | { ok: false; why: string };
export const ok = (props: Record<string, any>): Fill => ({ ok: true,
  props });
export const no = (why: string): Fill => ({ ok: false, why });

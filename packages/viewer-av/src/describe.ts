// The record of a film that is not ours: what is in it, each with
// its time. The shape is strict: a key nobody asked for (such as a
// count of views) makes the whole reply unusable.
import { z } from "zod";
import { fit, objectIn } from "./report";
import { timeMs } from "./times";

const T = (len: number) => z.string().transform((s, c) => {
  const v = timeMs(s, len);
  if (v === null) c.addIssue({ code: "custom", message: "time" });
  return v ?? 0;
});
const S = (n: number) => z.string().transform((s, c) => {
  const v = fit(s, n);
  if (v === null) c.addIssue({ code: "custom", message: "text" });
  return v ?? "";
});
const span = (len: number) => ({ from: T(len), to: T(len) });
const ordered = <A extends { from: number; to: number }>(a: A) =>
  a.to >= a.from;

function shape(len: number) {
  const seg = (k: string) => z.strictObject({ ...span(len), [k]: S(400) })
    .refine(ordered);
  return z.strictObject({
    hook: z.strictObject({ ...span(len), text: S(400) }).refine(ordered),
    structure: z.array(seg("what")).min(1).max(60),
    cuts: z.strictObject({ times: z.array(T(len)).max(400),
      rhythm: S(400) }),
    words: z.array(z.strictObject({ at: T(len), text: S(300) })).max(100),
    speech: z.array(z.strictObject({ ...span(len), text: S(600) })
      .refine(ordered)).max(200),
    sound: z.array(seg("what")).max(100),
    callToAction: z.strictObject({ at: T(len), text: S(300) }).nullable(),
    lessons: z.array(z.strictObject({ at: T(len), text: S(400) }))
      .min(1).max(30),
  });
}

export type FilmRecord = z.infer<ReturnType<typeof shape>>;

/** The record from the model's reply, or null when it is out of
 * shape. Times are milliseconds; `from` and `to` stay as given. */
export function parseRecord(said: string, lengthMs: number):
FilmRecord | null {
  const r = shape(lengthMs).safeParse(objectIn(said));
  return r.success ? r.data : null;
}

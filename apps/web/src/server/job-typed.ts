// What a client typed into a form of a job page, kept a short while on
// the server when the act was refused, so that the page gives it back.
// Only named fields are kept: never a password, a token or a code.
import { marketingCardRefusal } from "@payroll/marketing/marketing";
import type { Seat } from "./seat";
import { sharedKv } from "./shared-kv";

const AREA = "job-typed";
const KEEP = ["request", "words", "host", "registrar", "domain",
  "hostedWith", "hasWebsite", "accountId", "h_host", "h_cpanelUser",
  "h_docroot", "h_siteId", "h_teamId", "h_projectName"];
const LONGEST = 20_000;
const HOUR = 3600_000;

export type Typed = Partial<Record<string, string>>;

const key = (user: string, job: string) => `${user}/${job}`;

export async function typedOf(user: string, job: string): Promise<Typed> {
  const raw = await (await sharedKv()).get(AREA, key(user, job));
  return raw ? JSON.parse(raw) as Typed : {};
}

const save = async (user: string, job: string, t: Typed) => {
  const kv = await sharedKv();
  await kv.sweep(AREA, Date.now() - HOUR);
  if (Object.keys(t).length === 0) await kv.del(AREA, key(user, job));
  else await kv.put(AREA, key(user, job), JSON.stringify(t));
};

/** Drops everything typed on a job page. */
export const forgetTyped = (seat: Seat, job: string) =>
  save(seat.signer.userId, job, {});

/** Keeps the form's fields when `refused`, else forgets them. True when
 * one was too long to keep, so that the page can say so in words. */
export async function noteTyped(seat: Seat, job: string, f: FormData,
  refused: boolean): Promise<boolean> {
  const sent = KEEP.filter((k) => f.has(k));
  if (sent.length === 0) return false;
  let dropped = false;
  const user = seat.signer.userId;
  const t = await typedOf(user, job);
  for (const k of sent) {
    const v = String(f.get(k));
    // whole or not at all: an empty box is seen, a cut text is not
    if (refused && v.length <= LONGEST && !marketingCardRefusal(v)) {
      t[k] = v;
    } else delete t[k];
    if (refused && v.length > LONGEST) dropped = true;
  }
  await save(user, job, t);
  return dropped;
}

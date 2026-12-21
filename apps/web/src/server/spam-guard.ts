// The guard on the public sign-up and join forms: a field no person
// fills, and a count of posts for each address. No outside service and
// no cost. A post that fails the guard is answered as if it had gone
// through where that cannot be told apart (the program learns nothing),
// and nothing is sent, saved or looked up for it.
import { TRAP } from "../lib/spam-trap";
import { tries } from "./limit-store";

const TEN = 10 * 60_000;
/** Posts one address may make to one kind of form in ten minutes: all
 * the steps of a few honest tries, far below a program's pace. */
export const POSTS_PER_ADDRESS = 40;

export type Verdict = { ok: true } | { ok: false; why: "bot" }
  | { ok: false; why: "wait"; seconds: number };

type Hit = (key: string, max: number, ms: number) => Promise<number>;

export async function guardForm(form: FormData, ip: string,
  scope: string, hit: Hit = tries): Promise<Verdict> {
  const trap = form.get(TRAP);
  if (typeof trap === "string" && trap.trim() !== "") {
    return { ok: false, why: "bot" };
  }
  const seconds = await hit(`form:${scope}:${ip}`, POSTS_PER_ADDRESS, TEN);
  return seconds > 0 ? { ok: false, why: "wait", seconds } : { ok: true };
}

// Tries counted on the sign-up steps: asking for a code and reading
// it back. Checked before anything is looked up, so every address is
// answered alike. Returns the seconds to wait, 0 when it may go on.
import { wait } from "./rate-limit";

const TEN = 10 * 60_000;

export function signupWait(step: "start" | "check", who: string,
  ip: string): number {
  const own = step === "start" ? 5 : 10;
  const all = step === "start" ? 20 : 30;
  return Math.max(wait(`signup:${step}:w:${who.toLowerCase()}`, own, TEN),
    wait(`signup:${step}:i:${ip}`, all, TEN));
}

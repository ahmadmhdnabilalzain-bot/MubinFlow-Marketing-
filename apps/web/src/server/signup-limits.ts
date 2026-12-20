// Tries counted on the sign-up steps: asking for a code and reading
// it back. Checked before anything is looked up, so every address is
// answered alike. Returns the seconds to wait, 0 when it may go on.
import { tries } from "./limit-store";

const TEN = 10 * 60_000;

export async function signupWait(step: "start" | "check", who: string,
  ip: string): Promise<number> {
  const own = step === "start" ? 5 : 10;
  const all = step === "start" ? 20 : 30;
  return Math.max(
    await tries(`signup:${step}:w:${who.toLowerCase()}`, own, TEN),
    await tries(`signup:${step}:i:${ip}`, all, TEN));
}

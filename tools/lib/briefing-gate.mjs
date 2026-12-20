// The briefing chat's output check (LEDGER 4uk, 4ul): a reply of the
// briefing agent that asks for a password, a code or a login, or that
// shows the package price before the price step, is refused and sent
// back, as the 4rb ambition check is. It runs only for a call that
// names a gate in its usage context: "briefing" (no price allowed) or
// "briefing-price" (the price step; the figure is allowed). Any other
// call of the same role is not touched. Pure: no model.
const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";
const ascii = (t) => String(t).replace(/[٠-٩]/g, (d) => String(
  AR_DIGITS.indexOf(d))).replace(/[٬،]/g, ",");
const re = (parts, flags = "i") => new RegExp(parts.join(""), flags);
const sentences = (t) => String(t).split(/(?<=[.!?؟\n])\s+/);

const NEGATED = re(["\\b(never|don'?t|do not|doesn'?t|no need|not need|",
  "without|won'?t|will not|cannot|can'?t|no one|not|nor|stop)\\b|n't|",
  "(^|\\s)(لا|لن)(\\s|$)|بدون|دون|ما نحتاج"]);
const ASK_EN = re(["\\b(send|share|give|tell|provide|type|enter|paste|dm|",
  "text|email)\\b[^.!?\\n]{0,40}\\b(password|passcode|pin|otp|login|",
  "log-in|credentials|verification code|security code)\\b"]);
const ASK_AR = re(["(أرسل|ارسل|شارك|زودنا|زوّدنا|أعطنا|اعطنا)",
  "[^.!؟\\n]{0,40}(كلمة (السر|المرور)|الرمز|بيانات الدخول)"], "");
const PRICE = re(["\\b(5,?000|8,?000)\\b|\\b(price|cost|fee|charge|rate)s? ",
  "(is|are|of|starts?|from)\\s+(aed\\s*)?\\d|\\b(starts? from|as low as|",
  "between)\\s+(aed\\s*)?\\d[\\d,]{3,}"]);

/** The sentences that ask for a password, a code or a login. */
export const passwordAsks = (text) => sentences(text).filter((s) =>
  (ASK_EN.test(s) || ASK_AR.test(s)) && !NEGATED.test(s));

/** True when the text names a price figure or a price. */
export const showsPrice = (text) => PRICE.test(ascii(text));

/** Faults of one reply; `k.gate` is "briefing" or "briefing-price". */
export function briefingFaults(text, k = {}) {
  if (!["briefing", "briefing-price"].includes(k.gate)) return [];
  const out = passwordAsks(text).map((s) => `the reply asks for a `
    + `password, a code or a login ("${s.slice(0, 60)}"): access is `
    + "only through the Connect buttons (4ul)");
  if (k.gate === "briefing" && showsPrice(text)) {
    out.push("the reply shows or hints at the price before the price "
      + "step: the price comes last (4uk)");
  }
  return out;
}

// A phone or e-mail is recorded as public only when the client wrote it
// in this chat. The sign-up data is ours to reach them, never a page's.
import type { MarketingIntakeChatState } from "@payroll/contract";

const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+/g;
const PHONE = /(\+|\b00)?\d[\d ().-]{6,}\d/g;

const latin = (s: string) => s.replace(/[\u0660-\u0669\u06f0-\u06f9]/g,
  (d) => String(d.charCodeAt(0) & 0xf));

/** A UAE phone as 971..., or null when the run is no phone. */
function phone(run: string): string | null {
  const d = run.replace(/\D/g, "").replace(/^00/, "");
  const n = /^0\d{8,9}$/.test(d) ? `971${d.slice(1)}` : d;
  return /^971\d{7,9}$/.test(n) ? n : null;
}

/** Every e-mail and phone in a text, in one spelling each. */
function ways(text: string): string[] {
  const t = latin(text);
  return [...(t.match(EMAIL) ?? []).map((e) => e.toLowerCase()),
    ...(t.replace(EMAIL, " ").match(PHONE) ?? []).map(phone)
      .filter((n): n is string => n !== null)];
}

/** Why a `publicDetails` answer may not be recorded; [] when it may. */
export function marketingPublicProblems(st: MarketingIntakeChatState,
  value: string): string[] {
  const said = new Set(ways([...st.turns.filter((t) => t.from === "client")
    .map((t) => t.text), st.floor["publicDetails"]?.value ?? ""]
    .join("\n")));
  const made = ways(value).filter((w) => !said.has(w));
  return made.length === 0 ? [] : [`publicDetails holds ${made.join(", ")}, `
    + "which the client has not written: never take it from the sign-up; "
    + "ask the client what the site may show, and record their words"];
}

// The language of what a chat's client is sent after the chat's turn.
import type { MarketingIntakeChatState } from "@payroll/contract";

/** Arabic or English, from the last thing the client wrote that says:
 * a figure or a currency alone says neither. */
export function marketingWatchLang(st: MarketingIntakeChatState): "en" | "ar" {
  for (const x of st.turns.filter((y) => y.from === "client").reverse()) {
    if (/[\u0600-\u06FF]/.test(x.text)) return "ar";
    const words = x.text.match(/\b[A-Za-z]{2,}\b/g) ?? [];
    if (words.filter((w) => w !== "AED" && w !== "USD").length >= 2) {
      return "en";
    }
  }
  return "en";
}

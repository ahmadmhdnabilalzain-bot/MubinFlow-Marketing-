// Is a value the client has not confirmed written in a file? Whole
// values only, so a short name does not match inside another word; a
// phone or account number is found however its digits are grouped.
import { plain } from "./plain";

const unescape = (run: string): string => {
  try { return decodeURIComponent(run); } catch { return run; }
};

/** The text as a reader has it: folded lines joined, XML and address
 * escapes undone. */
export const readable = (text: string): string =>
  plain(text.replace(/\r\n[ \t]/g, ""))
    .replace(/(?:%[0-9A-Fa-f]{2})+/g, unescape);

const esc = (s: string): string =>
  s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const GROUPING = /[\s().\-]/g;
// Arabic writes "and", "so" and prepositions onto the word itself.
const ARABIC_PREFIX = "(?:[وف]?[بلك]?)?";
const EDGE = "\\p{L}\\p{M}\\p{N}";

function pattern(value: string): string {
  const bare = value.replace(GROUPING, "").replace(/^\+/, "");
  const digits = bare.replace(/\D/g, "").length;
  if (digits >= 6 && /^[A-Za-z0-9/]+$/.test(bare)) {
    return [...bare].map(esc).join("[\\s().\\-]*");
  }
  const words = value.trim().split(/\s+/).map(esc).join("\\s+");
  return /^[\u0600-\u06ff]/.test(value) ? ARABIC_PREFIX + words : words;
}

export function carries(text: string, value: string): boolean {
  const v = value.trim();
  if (v === "") return false;
  return new RegExp(`(?<![${EDGE}])${pattern(v)}(?![${EDGE}])`, "u")
    .test(text);
}

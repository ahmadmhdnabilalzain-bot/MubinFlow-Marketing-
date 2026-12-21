// Tokens of a text, counted offline (docs/plan/pool-knowledge-upgrade.md,
// unit 8). Check 8 of the pool audit used four characters a token; the
// seat's real count is higher, because rule cards, ids, numbers and
// Arabic split into more pieces. This counts with the cl100k_base byte
// pair encoding of the `gpt-tokenizer` package (MIT licence, the ranks
// ship inside the package: no network, no model call).
//
// It is a stand-in, not the seat's own tokenizer. Calibration, read off
// the live warm calls of org/pool-cache-live.json: a seat's whole
// prompt came to 1.08 to 1.13 times this count of its door alone, and
// the prompt holds more than the door (system text, the role's pack,
// the task). So the count is close to the door's real tokens, and no
// factor is applied.
import fs from "node:fs";
import { countTokens } from "gpt-tokenizer/encoding/cl100k_base";

export const TOKENIZER = "cl100k_base (gpt-tokenizer 4.1.2, MIT)";

/** The tokens of a text. */
export const tokensOf = (text) => countTokens(text);

const byFile = new Map();
/** The tokens of a file (0 when it is missing), kept while the file's
 * size and time stay the same. */
export function fileTokens(file) {
  let st;
  try { st = fs.statSync(file); } catch { return 0; }
  const key = `${st.size}:${st.mtimeMs}`, hit = byFile.get(file);
  if (hit?.key === key) return hit.tokens;
  const tokens = countTokens(fs.readFileSync(file, "utf8"));
  byFile.set(file, { key, tokens });
  return tokens;
}

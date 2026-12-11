// The last step of every build: lint the whole text, fit it to the
// family's length, refuse if it still does not fit, and return the
// prompt with its fields and warnings.
import { assemble, type Clause } from "./prompt-assemble";
import { LIMITS, hardCharsFor, wordCount } from "./prompt-limits";
import { refusals, warnings } from "./prompt-lint";
import {
  issue, refuse, type BuildResult, type Family, type Issue,
} from "./prompt-types";

export type Fields = Record<string, string | number | boolean>;

export function finish(family: Family, cs: Clause[], w: Issue[],
  r: Issue[], fields: Fields, sep = " "): BuildResult {
  const full = cs.filter((c) => c.lint !== false)
    .map((c) => c.text).join(sep);
  r.push(...refusals(full));
  w.push(...warnings(full));
  if (r.length > 0) return refuse(...r);
  const lim = LIMITS[family];
  const a = assemble(cs, lim.softWords, sep);
  const cap = hardCharsFor(family, a.text);
  if (a.text.length > cap) return refuse(issue("too-long",
    `${a.text.length} characters is over ${cap} for ${
      family} even after dropping what can go`));
  if (a.dropped.length > 0) w.push(issue("dropped",
    `to fit ${lim.softWords} words, dropped: ${a.dropped.join(", ")}`));
  const words = wordCount(a.text);
  if (words > lim.softWords) w.push(issue("long",
    `${words} words is over ${lim.softWords}: detail may drop out`));
  return { ok: true, family, prompt: a.text, words,
    chars: a.text.length, fields, warnings: w, dropped: a.dropped };
}

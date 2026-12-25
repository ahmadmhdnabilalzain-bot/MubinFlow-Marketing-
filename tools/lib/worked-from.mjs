// A seat names, in its closing line, each pool file it worked from and
// the rule it took. The claim is checked, never believed: the file was
// sent to that call, the rule is in it, and its words show in the work.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  "..", "..");

const wordsOf = (text) => String(text).toLowerCase()
  .split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean);

/** The tools a loop seat writes its work through. */
export const WRITES = new Set(["artifact_submit", "artifact_check",
  "signoff_decide", "review_record", "consult", "escalate"]);

export const ASK_WORKED = " In that line also name each pool file you "
  + "worked from and the rule you took, as written, one a line: "
  + "worked: <file> :: <rule>.";

const CLAIM = /^\W*worked(?: from)?:\s*`?([\w./-]+\.\w+)`?\s*::\s*(.+)$/i;

export function claimsOf(said) {
  return String(said ?? "").split(/\n|;\s*(?=worked)/i).flatMap((l) => {
    const m = CLAIM.exec(l.trim());
    return m ? [{ file: m[1], rule: m[2].replace(/[\s;`"]+$/, "")
      .replace(/^[`"]+/, "") }] : [];
  });
}

// four words in a row, or a figure with its neighbour
const shows = (rule, work) => rule.some((w, i) =>
  (i + 4 <= rule.length
    && work.includes(` ${rule.slice(i, i + 4).join(" ")} `))
  || (/\d/.test(w) && i + 1 < rule.length
    && work.includes(` ${w} ${rule[i + 1]} `)));

const holds = (text, rule) =>
  ` ${wordsOf(text).join(" ")} `.includes(` ${rule.join(" ")} `);

function judge(claim, root, sent, part, sentText) {
  if (!sent.has(claim.file)) return "not sent";
  const p = path.join(root, claim.file);
  const rule = wordsOf(claim.rule);
  if (rule.length < 4 || !fs.existsSync(p)
    || !holds(fs.readFileSync(p, "utf8"), rule)) {
    return "rule not in the file";
  }
  // a file sent only in part is claimed from what the call carried
  return part.has(claim.file) && !holds(sentText ?? "", rule)
    ? "rule not sent" : "checked";
}

export function checkClaims(claims, { root, carried, work, sent: text }) {
  const part = new Set(Object.keys(carried?.part ?? {}));
  const sent = new Set([...(carried?.whole ?? []), ...part]);
  const written = ` ${wordsOf(work).join(" ")} `;
  return claims.map((c) => {
    const is = judge(c, root, sent, part, text);
    return { file: c.file, is,
      shown: is === "checked" && shows(wordsOf(c.rule), written) };
  });
}

/** Adds the checked claims to the call's record: names, no words. */
export function noteWorked(door, said, work, sent) {
  const claims = claimsOf(said);
  if (!claims.length || !door?.pool) return;
  door.pool = { ...door.pool, worked: checkClaims(claims,
    { root: REPO, carried: door.pool.carried, work: work ?? "", sent }) };
}

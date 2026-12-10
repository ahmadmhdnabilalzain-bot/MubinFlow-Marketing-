// Joins a prompt from clauses and, when it is too long, drops the
// least valuable clauses first. `keep` is the clause's rank: 1 is never
// dropped, 9 goes first. Only clauses ranked 5 or more may be dropped;
// the order of the rest is kept. The order follows the compression
// rule the Seedance guides give: reference roles first, then the
// opening state, the action and its end, the locks, and last the
// exclusions, camera colour and sound.
import { wordCount } from "./prompt-limits";

/** `lint: false` marks fixed wording of ours, not the spec's. */
export type Clause = {
  text: string; keep: number; label: string; lint?: boolean;
};

export const clause = (text: string, keep: number, label: string,
  lint = true): Clause => ({ text, keep, label, lint });

export type Assembled = { text: string; dropped: string[] };

const join = (cs: Clause[], sep: string) =>
  cs.map((c) => c.text).filter((t) => t !== "").join(sep);

/** The clause to drop next: highest rank, the latest among equals. */
function victim(cs: Clause[]): number {
  let at = -1;
  for (let i = 0; i < cs.length; i++) {
    const c = cs[i]!;
    if (c.keep >= 5 && c.text !== ""
      && (at < 0 || c.keep >= cs[at]!.keep)) at = i;
  }
  return at;
}

/** The prompt, and the labels of what was dropped to fit `soft`. */
export function assemble(cs: Clause[], soft: number, sep = " "):
Assembled {
  const live = cs.slice();
  const dropped: string[] = [];
  while (wordCount(join(live, sep)) > soft) {
    const at = victim(live);
    if (at < 0) break;
    dropped.push(live[at]!.label);
    live.splice(at, 1);
  }
  return { text: join(live, sep), dropped };
}

// The judging act of `media_make`: the quality reviewer accepts or
// refuses one attempt. An attempt the viewer found fault in, or could
// not look at, is refused only: it cannot be accepted.
import type { MarketingMediaMakeInput } from "@payroll/contract";
import { marketingAuditMove } from "./toolhost-moves";
import { marketingAttemptOwes, marketingAttemptVerdict } from "./talks-n";
import { settleShot } from "./first-shot-make";
import { marketingEnsureReferences } from "./references";
import { madeAnswer, makeKit } from "./toolhost-make-view";
import {
  marketingToolNo, type MarketingToolAnswer, type MarketingToolEnv,
} from "./toolhost-types";

/** `media_make`, act judge. */
export async function marketingToolJudge(env: MarketingToolEnv,
  i: MarketingMediaMakeInput): Promise<MarketingToolAnswer> {
  marketingEnsureReferences({ pack: ["quality-reviewer"] });
  const { attempts } = makeKit(env);
  const rows = await attempts.list(env.run.client, i.piece);
  const a = rows.find((x) => x.asset === i.asset
    && x.attempt === i.attempt);
  if (!a || !a.file) {
    return marketingToolNo("not-ready", "no such attempt with a file");
  }
  const to = i.verdict === "accept" ? "accepted" : "rejected";
  if (to === "rejected" && i.cause === undefined) {
    return marketingToolNo("bad-input", "a refusal of a paid "
      + "attempt names its cause: the paid output is waste and the "
      + "cause is logged (right first time)");
  }
  // the verdict on the talk is filed first, then the decision: a retry
  // that finds the decision filed still files a verdict that is missing
  const verdict = () => marketingAttemptVerdict(env,
    { ...a, state: to }, to === "accepted" ? null
      // the input's shape holds a note on every refusal
      : { cause: i.cause!, said: i.words?.trim() || i.note! }, i.words)
    .then(() => null, (x: Error) => marketingToolNo("store-failed",
      x.message));
  if (a.state === to) {
    return await verdict() ?? madeAnswer(a, rows, [], true);
  }
  if (a.state !== "made") {
    return marketingToolNo("already-decided",
      `attempt ${a.attempt} is ${a.state}`);
  }
  if (to === "accepted" && a.looked !== "usable") {
    return marketingToolNo("not-usable", "the viewer did not clear this "
      + "attempt: it can be refused, not accepted");
  }
  // an acceptance that ends a talk carries the reviewer's own words
  const owes = to === "accepted" ? await marketingAttemptOwes(env, i) : null;
  if (owes) return marketingToolNo("bad-input", owes);
  const unfiled = await verdict();
  if (unfiled) return unfiled;
  const next = { ...a, state: to as "accepted" | "rejected",
    ...(i.note ? { note: i.note } : {}) };
  const w = await attempts.update(next);
  if (!w.ok) return marketingToolNo("store-failed", w.message);
  await settleShot(env, i.piece, i.asset, a.attempt, a.cost,
    to === "accepted" ? "used" : "waste", i.cause);
  await marketingAuditMove(env.ports, env.run.client, env.run.agent,
    ["judge", i.asset, String(i.attempt), to]);
  return madeAnswer(next, rows.map((x) => x === a ? next : x), [], false);
}

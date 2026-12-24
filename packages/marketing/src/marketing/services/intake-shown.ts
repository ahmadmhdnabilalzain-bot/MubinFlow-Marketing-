// Two checks before a client is asked to approve: every claim its own
// files make was put to it, and the read-back shows every fact met.
import {
  MarketingClaim, type MarketingIntakeChatState, type MarketingNeed,
} from "@payroll/contract";

const squash = (s: string) => s.replace(/\s+/g, " ").trim().toLowerCase();

/** Whether these words are in a message the client typed. */
export function marketingClientTyped(
  st: Pick<MarketingIntakeChatState, "turns">, words: string): boolean {
  const want = squash(words);
  return want.length > 1 && st.turns.some((t) => t.from === "client"
    && !t.text.startsWith("[the client uploaded")
    && squash(t.text).includes(want));
}

/** Why the claims of the client's files do not allow the hand-over. */
export function marketingClaimsProblems(
  st: Pick<MarketingIntakeChatState, "uploads" | "turns" | "claims">):
string[] {
  const claims = st.claims ?? [];
  const unread = st.uploads.filter((u) => u.read && !u.field
    && !claims.some((c) => c.file === u.name))
    .map((u) => `claims of "${u.name}" are not listed: give each thing `
      + "it says that would be published (`claims`, or claim \"none\")");
  const unasked = claims.filter((c) => c.claim !== "none" && !c.dropped
    && !(c.answer && marketingClientTyped(st, c.answer)))
    .map((c) => `claim "${c.claim}" (${c.file}) is not confirmed: ask the `
      + "client, then quote their words in `answer`, or set `dropped`");
  return [...unread, ...unasked];
}

/** The claims of a turn, or why they cannot be read. */
export function marketingClaimsTaken(st: MarketingIntakeChatState,
  given: unknown) {
  if (given === undefined) {
    return { claims: st.claims, changed: false, problems: [] };
  }
  const p = MarketingClaim.array().safeParse(given);
  if (!p.success) {
    return { claims: st.claims, changed: false, problems: [`claims: ${
      p.error.issues.slice(0, 3).map((i) =>
        `${i.path.join(".")} ${i.message}`).join("; ")}`] };
  }
  return { claims: p.data, problems: [],
    changed: JSON.stringify(p.data) !== JSON.stringify(st.claims) };
}

/** What a read-back must hold and does not: the client's answer to each
 * need met, and how the work goes round what cannot be had. */
export function marketingReadBackMissing(say: string,
  needs: MarketingNeed[]): string[] {
  const shown = squash(say);
  return needs.flatMap((n) => {
    const cannot = n.way === "cannot";
    if (!cannot && (n.status !== "met" || n.way === "agent")) return [];
    const fact = cannot ? n.around : n.answer;
    if (fact === undefined) {
      return [`${n.what}: write what the client told you in \`answer\``];
    }
    return shown.includes(squash(fact).replace(/[.]$/, ""))
      ? [] : [`${n.what}: ${fact}`];
  });
}

// Each draft slot gets its own strategy statement (the owner's rule:
// the five are totally different). After the brainstorm the council
// deals the statements out by chance, one to a slot and none twice, so
// the drafts can always make five different ones; a member drafts to
// the statements it was given, and a draft on another is dropped.
import type { MarketingCouncilInput } from "@payroll/contract";

/** The statements dealt to each member, in the order of its drafts.
 * Throws when there are fewer statements than slots. */
export function assignStatements(i: MarketingCouncilInput,
  members: readonly string[], perMember: number, rng: () => number):
  Map<string, string[]> {
  const need = members.length * perMember;
  if (i.statements.length < need) {
    throw new Error(`${i.statements.length} strategy statements for `
      + `${need} drafts: each draft needs its own`);
  }
  const dealt = i.statements.map((s) => ({ id: s.id, k: rng() }))
    .sort((a, b) => a.k - b.k).map((s) => s.id).slice(0, need);
  return new Map(members.map((m, n) => [m,
    dealt.slice(n * perMember, (n + 1) * perMember)]));
}

/** The screens dealt to each draft slot: a slot's own, none shared
 * between two slots, so that no screen can appear in more than one of
 * the five. Empty pools when there are fewer screens than slots. */
export function assignScreens(i: MarketingCouncilInput,
  members: readonly string[], perMember: number, rng: () => number):
  Map<string, string[][]> {
  const slots = members.length * perMember;
  const each = Math.min(6, Math.floor(i.screens.length / slots));
  const pool = i.screens.map((s) => ({ s, k: rng() }))
    .sort((a, b) => a.k - b.k).map((x) => x.s);
  return new Map(members.map((m, n) => [m, Array.from({ length: perMember },
    (_, k) => pool.slice((n * perMember + k) * each,
      (n * perMember + k + 1) * each))]));
}

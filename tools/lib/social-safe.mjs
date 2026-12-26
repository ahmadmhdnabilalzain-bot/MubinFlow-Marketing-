// The last door before a client (LEDGER 4zd): a figure or a rank nothing
// on file proves, and a thing the client refused, never pass. Code never
// edits a client's text, by writing or by cutting: each finding, with its
// sentence, is its writer's to mend.
import { claimFaults } from './social-positioning.mjs';
import { refusedFaults } from './social-refused.mjs';

/** The faults that are never a matter of taste. */
export const hardFaults = (w, brief, { things = [], passed = [] } = {}) => [
  ...claimFaults(w, brief.positioning, brief),
  ...refusedFaults(things, w, passed)];

const sentences = (v) => (typeof v === 'string'
  ? v.split(/(?<=[.!?؟\n])/).map((s) => s.trim()).filter(Boolean)
  : Object.values(v ?? {}).flatMap(sentences));

/** Each hard fault behind the exact sentence that makes it, where one
 * sentence alone does. */
export function findings(w, brief, rules) {
  const all = sentences(w);
  const alone = (s) => [{ caption: { en: s } }, { picture: s },
    { campaign: { things: [{ thing: s }] } }]
    .flatMap((piece) => hardFaults(piece, brief, rules));
  const found = all.map((s) => [s, alone(s)]);
  return hardFaults(w, brief, rules).map((fault) => {
    const hit = found.find(([, faults]) => faults.includes(fault));
    return hit ? `"${hit[0]}": ${fault}` : fault;
  });
}

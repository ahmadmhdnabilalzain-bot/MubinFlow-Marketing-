// The one kind of call the gateway lets through without the sector bar,
// role knowledge or an order file: the rule read (LEDGER 5br, ruled by
// the lead). It carries its own rules and order steps in the system text
// and only the drafts in the message; it answers findings, so it can
// neither write a piece nor approve one.
import { jsonOf } from './gen-loop-record.mjs';
import { SYSTEM } from './rule-reader.mjs';
import { sha16 } from './knowledge-pool.mjs';

const DRAFT = /^--- (the draft|draft \S+) ---\n/;
const ANSWER = ['findings', 'notes', 'setAside', 'drafts'];

/** Whether a call is a rule read by what it sends; never by its label. */
export const isRuleRead = ({ system, task, files, guides }) =>
  String(system).startsWith(SYSTEM) && DRAFT.test(String(task))
  && !files?.length && !guides?.length;

/** For the gateway: what a rule read carries and what its line records.
 * Null when the call may not use the exemption. */
export function ruleCall(spec) {
  const r = spec.ruleRead;
  if (spec.provider !== 'anthropic' || !r || !isRuleRead(r)) return null;
  return { k: { prefix: '' }, door: { delivered: true, kind: 'rule-read',
    sectionsSha: sha16(r.system) } };
}

/** The answer, or a throw: a rule read returns findings, nothing else. */
export function findingsOnly(text) {
  const got = jsonOf(text, 'the rule read');
  const extra = Object.keys(got).filter((k) => !ANSWER.includes(k));
  if (extra.length) {
    throw new Error(`a rule read answered more than findings: ${extra}`);
  }
  return text;
}

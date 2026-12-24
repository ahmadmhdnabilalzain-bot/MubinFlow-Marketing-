// The calls the gateway lets through without the sector bar, role
// knowledge or an order file, ruled by the lead. The rule read (LEDGER
// 5br) carries its own rules and order steps in the system text and only
// the drafts in the message; it answers findings, so it can neither
// write a piece nor approve one. The blind read is a reader meant to
// know nothing: one line saying so, and the screens it judges. The law
// read carries the law pages and the ads, and answers verdicts only.
import { jsonOf } from './gen-loop-record.mjs';
import { FRESH_SYSTEM, freshTask } from './fresh-eyes.mjs';
import { SYSTEM } from './rule-reader.mjs';
import { SYSTEM as LAW } from './ad-law.mjs';
import { SYSTEM as MEANING } from './meaning-reader.mjs';
import { promptsRead, rulesCarried } from './set-marks.mjs';
import { sha16 } from './knowledge-pool.mjs';

const DRAFT = /^--- (the draft|draft \S+) ---\n/;
const ANSWER = ['findings', 'notes', 'setAside', 'drafts'];

/** Whether a call is a rule read by what it sends; never by its label. */
export const isRuleRead = ({ system, task, files, guides }) =>
  String(system).startsWith(SYSTEM) && DRAFT.test(String(task))
  && !files?.length && !guides?.length;

/** The words every reader's task opens with, whatever the screens. */
const ASKS = freshTask([]).split(' are the first screens of ')[0];

export const isBlindRead = ({ system, task, files, guides }) =>
  system === FRESH_SYSTEM && String(task).startsWith(`${ASKS} are the `)
  && !files?.length && !guides?.length;

/** The reading of a regulated order's ads: the law pages in the system
 * text and only the ads in the message; it answers verdicts. */
export const isLawRead = ({ system, task, files, guides }) =>
  String(system).startsWith(`${LAW}\n\nLAW PAGES\n`)
  && String(task).startsWith('ADVERTISEMENTS (data)\n')
  && !files?.length && !guides?.length;

/** The meaning read of one piece: its rules in the system text and only
 * the piece in the message; it answers faults. */
export const isMeaningRead = ({ system, task, files, guides }) =>
  String(system).startsWith(`${MEANING}\n\nRULES\n`)
  && String(task).startsWith('PIECE (data)\n')
  && !files?.length && !guides?.length;

const kindOf = (r) => (isRuleRead(r) ? 'rule-read'
  : isBlindRead(r) ? 'blind-read' : isLawRead(r) ? 'law-read'
  : isMeaningRead(r) ? 'meaning-read' : null);

/** A reading of set prompts says which pool rules it was sent whole. */
const marksOf = (kind, r) => (kind === 'rule-read'
  && promptsRead(r.task).length ? { rules: rulesCarried(r.system),
    read: promptsRead(r.task).map((p) => p.sha) } : {});

/** For the gateway: what a rule read carries and what its line records.
 * Null when the call may not use the exemption. */
export function ruleCall(spec) {
  const r = spec.ruleRead;
  const kind = spec.provider === 'anthropic' && r ? kindOf(r) : null;
  return kind ? { k: { prefix: '' }, door: { delivered: true, kind,
    sectionsSha: sha16(r.system), ...marksOf(kind, r) } } : null;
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

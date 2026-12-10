// Spike alarms and the safe stop of automatic replies. One alarm per
// cause (the subject), raised once, like `figures-alarms.ts`; a worse
// finding on the same cause raises its level, never a second alarm.
// While an alarm is open at level 1 or above, automatic replies are held
// until a named person clears it: the crisis playbook says safe-stop
// first and restart only when a person has released it (skills/
// community-manager/playbooks/run-a-comment-crisis.md, read 2026-12-10).
// Level 0 is a watch: logged, no alarm, no hold.
import type { SpikeFinding } from "./spike-detect";

export interface SpikeAlarm {
  readonly key: string;
  readonly subject: string;
  readonly level: 1 | 2 | 3;
  readonly raisedAt: string;
  readonly answerBy: string;
  readonly figures: string;
  readonly routeToAccountManager: boolean;
  /** Who cleared it: a person, never an agent. */
  readonly clearedBy?: string;
  readonly clearedAt?: string;
}

export const spikeAlarmKey = (subject: string) => `comment-spike/${subject}`;

const MIN = 60_000;
/** Level 1: 30 minutes. Level 2 and 3: at once. */
function answerBy(level: 1 | 2 | 3, at: string): string {
  if (level === 1) return new Date(Date.parse(at) + 30 * MIN).toISOString();
  return new Date(Date.parse(at)).toISOString();
}

export interface SpikeRaise {
  readonly alarms: readonly SpikeAlarm[];
  readonly raised: readonly SpikeAlarm[];
  readonly raisedLevel: readonly SpikeAlarm[];
}

/** Apply findings to the alarms held. A new cause raises one alarm; the
 * same open cause at a higher level raises that alarm's level; a cleared
 * cause that trips again is a new alarm. */
export function spikeRaise(alarms: readonly SpikeAlarm[],
  findings: readonly SpikeFinding[], now: string): SpikeRaise {
  const next = [...alarms];
  const raised: SpikeAlarm[] = [];
  const raisedLevel: SpikeAlarm[] = [];
  for (const f of findings) {
    if (f.level === 0) continue;
    const key = spikeAlarmKey(f.subject);
    const at = next.findIndex((a) => a.key === key
      && a.clearedAt === undefined);
    if (at < 0) {
      const a: SpikeAlarm = { key, subject: f.subject, level: f.level,
        raisedAt: now, answerBy: answerBy(f.level, now),
        figures: f.evidence,
        routeToAccountManager: f.routeToAccountManager };
      next.push(a);
      raised.push(a);
    } else if (f.level > next[at]!.level) {
      const a: SpikeAlarm = { ...next[at]!, level: f.level,
        answerBy: answerBy(f.level, now), figures: f.evidence,
        routeToAccountManager: next[at]!.routeToAccountManager
          || f.routeToAccountManager };
      next[at] = a;
      raisedLevel.push(a);
    }
  }
  return { alarms: next, raised, raisedLevel };
}

/** Open alarms past their answer time that nobody has cleared. */
export const spikeOverdue = (alarms: readonly SpikeAlarm[], now: string) =>
  alarms.filter((a) => a.clearedAt === undefined && a.answerBy <= now);

export interface ReplyHold {
  readonly held: boolean;
  readonly reason: string;
  readonly alarms: readonly string[];
}

/** May an automatic reply go? Held while any alarm is open. */
export function spikeReplyHold(alarms: readonly SpikeAlarm[]): ReplyHold {
  const open = alarms.filter((a) => a.clearedAt === undefined);
  if (open.length === 0) return { held: false, reason: "", alarms: [] };
  return { held: true, alarms: open.map((a) => a.key),
    reason: "Automatic replies are held: a spike alarm is open "
      + `(${open.map((a) => a.key).join(", ")}). A person clears it.` };
}

/** Refused unless the clearer is a named person. An agent's id is never
 * a person: ids that look like an agent or a system are refused. */
const NOT_A_PERSON = /^(agent|system|auto|bot|worker)\b|[-_]agent$/i;

export function spikeClear(alarms: readonly SpikeAlarm[], key: string,
  by: string, at: string): SpikeAlarm[] {
  const name = by.trim();
  if (name === "" || NOT_A_PERSON.test(name))
    throw new Error("Only a named person can clear a spike alarm and "
      + "restart automatic replies.");
  if (!alarms.some((a) => a.key === key && a.clearedAt === undefined))
    throw new Error(`No open spike alarm ${key} to clear.`);
  return alarms.map((a) => a.key === key && a.clearedAt === undefined
    ? { ...a, clearedBy: name, clearedAt: at } : a);
}

/** The gate an automatic send passes through. */
export function spikeGateAutoReply(alarms: readonly SpikeAlarm[]):
  { ok: true } | { ok: false; reason: string } {
  const h = spikeReplyHold(alarms);
  return h.held ? { ok: false, reason: h.reason } : { ok: true };
}

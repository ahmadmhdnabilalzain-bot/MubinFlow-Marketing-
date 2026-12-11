// Spike alarms and the safe stop of automatic replies. One alarm per
// cause (the subject), raised once, like `figures-alarms.ts`; a worse
// finding on the same cause raises its level, never a second alarm.
// While an alarm is open at level 1 or above, automatic replies are held
// until a quiet reading releases it: the crisis playbook says safe-stop
// first and restart only once the cause has gone quiet (skills/
// community-manager/playbooks/run-a-comment-crisis.md, read 2026-12-10).
// The detector's fresh reading of the same cause is the release; no
// person is in the loop.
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
  /** What released it: the detector's quiet reading of the cause. */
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
      + `(${open.map((a) => a.key).join(", ")}). `
      + "A quiet reading releases it." };
}

/** How long a cause must have been open before a quiet reading may
 * release it: level 1, 30 minutes; level 2, 2 hours; level 3, the 6
 * hours of sustained volume that made it major. */
export const SPIKE_QUIET_MIN = { 1: 30, 2: 120, 3: 360 } as const;
export const SPIKE_RELEASER = "detector: quiet reading";

/** Releases an open alarm only on a fresh detector finding for the
 * same cause at level 0 (no signal, no voice, no trigger word), read
 * after the quiet time for the alarm's level. Anything else throws. */
export function spikeRelease(alarms: readonly SpikeAlarm[], key: string,
  reading: SpikeFinding, at: string): SpikeAlarm[] {
  const open = alarms.find((a) => a.key === key && a.clearedAt === undefined);
  if (!open) throw new Error(`No open spike alarm ${key} to release.`);
  if (spikeAlarmKey(reading.subject) !== key) throw new Error(
    `The reading is for ${reading.subject}, not ${key}.`);
  if (reading.level !== 0) throw new Error(
    `Not released: the cause is still at level ${reading.level}.`);
  const need = SPIKE_QUIET_MIN[open.level] * MIN;
  if (Date.parse(at) - Date.parse(open.raisedAt) < need) throw new Error(
    `Not released: level ${open.level} stays open for `
    + `${SPIKE_QUIET_MIN[open.level]} minutes at least.`);
  return alarms.map((a) => a === open
    ? { ...a, clearedBy: SPIKE_RELEASER, clearedAt: at } : a);
}

/** The gate an automatic send passes through. */
export function spikeGateAutoReply(alarms: readonly SpikeAlarm[]):
  { ok: true } | { ok: false; reason: string } {
  const h = spikeReplyHold(alarms);
  return h.held ? { ok: false, reason: h.reason } : { ok: true };
}

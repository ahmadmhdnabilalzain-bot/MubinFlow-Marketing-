// What the rented machines and the volume cost, in the spend log: hours
// times the rate when we end one, RunPod's own bill when it has it (a
// machine that ended itself is settled from that). No machine id is
// written, only a mark of it.
import { createHash } from 'node:crypto';
import { gatedFetch, nowUae } from '../usage.mjs';
import { readSpend, recordSpend } from '../spend.mjs';

export const BILLING = 'https://api.runpod.io/v2/billing/pods';
const MAX_HOURS = 4.25;

const mark = (id) => createHash('sha256').update(String(id)).digest('hex')
  .slice(0, 12);

/** What RunPod has billed for this machine so far, or null. */
export async function billed(id, fetchFn = gatedFetch) {
  try {
    const r = await fetchFn(BILLING);
    const rows = (await r.json()).records.filter((x) => x.podId === id);
    return rows.length
      ? rows.reduce((a, x) => a + x.totalAmount, 0) : null;
  } catch { return null; }
}

function line(fields, usd, basis) {
  const costUsd = Math.round(usd * 1e4) / 1e4;
  return recordSpend({ at: nowUae(), job: 'INT-site-visit',
    role: 'web-developer', provider: 'runpod', outcome: 'ok', costUsd,
    estimateUsd: costUsd, basis, ...fields }, { service: 'website' });
}

/** One machine's time. `billed` wins over hours times rate. */
export function charge(state, { billed: bill = null, now = Date.now() }) {
  const hours = Math.min(MAX_HOURS, (now - state.at) / 3600_000);
  const usd = bill ?? hours * (state.usdPerHour ?? 0);
  return line({ callId: `visit-${mark(state.id)}`, step: 'machine-time',
    model: state.card, units: { hours: Math.round(hours * 100) / 100 } },
  usd, bill === null ? 'estimate' : 'reported');
}

/** A machine we ended or found gone: the bill if there is one. */
export const chargeEnd = async (state) => charge(state,
  { billed: await billed(state.id) });

/** The volume's keep, once for each day it is used (USD 0.07 a GB a
 * month). A volume grown in the day replaces that day's line. */
export function storage(gb, now = Date.now()) {
  const day = new Date(now).toISOString().slice(0, 10);
  const callId = `visit-volume-${day}`;
  const had = readSpend().filter((l) => l.callId === callId);
  if (had.some((l) => l.units?.gb >= gb)) return null;
  return line({ callId, step: 'storage', model: 'network-volume',
    units: { gb, day }, ...(had.length ? { corrects: true } : {}) },
  gb * 0.07 / 30, 'estimate');
}

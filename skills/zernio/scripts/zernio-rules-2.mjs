// Second rule set: scopes, caps, platform fields, cost.
import { flag } from './zernio-rules.mjs';

const HOURLY = 25;
const DAILY = {
  instagram: 100, facebook: 250, threads: 250, twitter: 50,
  pinterest: 25, tiktok: 15,
};

export function scopeFlags(plan) {
  const out = [];
  for (const a of plan.accounts || []) {
    const s = a.scopes || [];
    if (s.includes('ads') || s.length === 0) {
      out.push(flag('scopes', 'error',
        `${a.platform} is connected with ${s.length ? 'ads' : 'every'} `
        + 'scope.',
        'Reconnect with scopes=posting (add analytics only if the '
        + 'client said yes).'));
    }
  }
  const noComments = new Set((plan.accounts || [])
    .filter((a) => !(a.scopes || []).includes('comments'))
    .map((a) => a.id));
  for (const p of plan.posts || []) {
    for (const e of p.platforms) {
      if (!e.firstComment || !noComments.has(e.accountId)) continue;
      out.push(flag('scopes', 'warn',
        'A first comment is set on an account without comments scope.',
        'It is skipped silently: put the link in the caption.', p.id));
    }
  }
  return out;
}

function count(map, key, extra) {
  const cur = map.get(key) || { n: 0, ...extra };
  cur.n += 1;
  map.set(key, cur);
}

export function capFlags(plan) {
  const hours = new Map();
  const days = new Map();
  for (const p of plan.posts || []) {
    for (const e of p.platforms) {
      const at = e.scheduledFor || p.scheduledFor || '';
      const k = `${e.accountId}|${e.platform}`;
      count(hours, `${k}|${at.slice(0, 13)}`, { acc: e.accountId });
      count(days, `${k}|${at.slice(0, 10)}`, { pf: e.platform, d: at });
    }
  }
  const out = [];
  for (const v of hours.values()) {
    if (v.n > HOURLY) {
      out.push(flag('cap', 'warn',
        `${v.n} posts in one hour on one account; the cap is ${HOURLY}.`,
        'Spread them; extras are held and post late.'));
    }
  }
  for (const v of days.values()) {
    const cap = DAILY[v.pf];
    if (cap && v.n > cap) {
      out.push(flag('cap', 'warn',
        `${v.n} ${v.pf} posts on one day; the cap is ${cap}.`,
        'Move some to another day.'));
    }
  }
  return out;
}

export function fieldFlags(plan) {
  const out = [];
  for (const p of plan.posts || []) {
    const t = p.tiktokSettings || {};
    for (const e of p.platforms) {
      const d = e.platformSpecificData || {};
      if (e.platform === 'pinterest' && !d.boardId) {
        out.push(flag('fields', 'error', 'Pinterest entry has no boardId.',
          'Send boardId on every pin.', p.id));
      }
      if (e.platform === 'tiktok'
        && !(t.content_preview_confirmed && t.express_consent_given)) {
        out.push(flag('fields', 'error',
          'TikTok needs content_preview_confirmed and '
          + 'express_consent_given.', 'Set both true.', p.id));
      }
    }
  }
  return out;
}

const band = (n) => (n <= 2 ? 0 : n <= 10 ? 6 : n <= 100 ? 3 : 1);

export function costFlags(plan) {
  const c = plan.cost;
  if (!c) return [];
  let usd = 0;
  for (let i = 1; i <= c.clientAccounts; i += 1) {
    usd += band(c.workspaceBefore + i);
  }
  // The price is the owner's fixed AED 800 per period (4ho, 4ml); cost is
  // only shown, and flagged when it passes half the price.
  const aed = Math.round(usd * 3.6725);
  const sev = aed > 400 ? 'error' : null;
  if (!sev) return [];
  return [flag('cost', sev,
    `Marginal cost is $${usd}, AED ${aed}: above half the fixed `
    + 'scheduling price of AED 800.',
    'Report to the costing analyst; the managing director settles it. '
    + 'The price does not change.')];
}

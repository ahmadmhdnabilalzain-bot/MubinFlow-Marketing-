// Live run for unit U09: the real tools on realistic internal cases.
import fs from 'node:fs';
import { briefModelFaults, practicalQuestions, packageFaults }
  from '../../../tools/rules-u09.test.mjs';
import { checkBuild } from
  '../../../skills/ppc-specialist/scripts/check-meta-build.mjs';
import { permitFlags } from
  '../../../skills/ppc-specialist/scripts/platform-flag.mjs';
import { routeHook, answerLate } from
  '../../../packages/connect-meta/src/dm-ops.ts';
import { spendWithinMonthly } from
  '../../../packages/engine/src/marketing/spend-watch.ts';

let log = '# U09 live run, 2026-12-17\n\n';
const out = (t, v) => {
  log += `## ${t}\n${JSON.stringify(v, null, 1)}\n\n`;
};
const brief = fs.readFileSync('docs/briefs/w-rules-unit.md', 'utf8');
out('4ge this unit brief (real)', briefModelFaults(brief));
out('4ge a bad brief', briefModelFaults(
  'ROLE: WORKER\nEvery worker runs Opus 5.5 in fast mode.'));
out('4gs a practical vs an interview question', [
  practicalQuestions('### Q1\nRender a 10 second clip of the logo.\n'
    + 'Expected answer: file'),
  practicalQuestions('### Q1\nWhy does Cycles need a denoiser?\n'
    + 'Expected answer: noise')]);
const post = { organic: true, client: { sector: 'property' },
  permit: { qr: true } };
out('4hb organic villa post, QR but no number', permitFlags(post));
out('4hb same post with number and QR',
  permitFlags({ ...post, permit: { number: 'P-1', qr: true } }));
const t0 = '2027-01-05T03:07:00.000Z';
const ev = (id, text, o = {}) => ({ id, kind: 'message',
  platform: 'instagram', senderId: 'u1', ownId: 'brand', text,
  receivedAt: t0, ...o });
const seen = new Set(); const sent = new Set(['m9']);
out('4hr routes at 03:07 Gulf-night', [
  routeHook(ev('m1', 'Do you deliver to Sharjah?'), seen, sent),
  routeHook(ev('m2', 'I want a refund, this is a scam'), seen, sent),
  routeHook(ev('m3', 'thanks!', { senderId: 'brand' }), seen, sent),
  routeHook(ev('m9', 'Sent by the agent'), seen, sent),
  routeHook(ev('m1', 'Do you deliver to Sharjah?'), seen, sent)]);
out('4hr late at +16 min', answerLate('2027-01-05T03:22:00.000Z',
  '2027-01-05T03:23:00.000Z'));
const day = (date, spend) => ({ date, platform: 'tiktok', campaignId: 'c',
  campaignName: 'Jan', spend, currency: 'AED', impressions: 1, clicks: 1,
  conversions: 1 });
const rows = [day('2027-01-03', 1200), day('2027-01-12', 1100)];
out('4hn client figure 3000, 2300 spent, ask 800',
  spendWithinMonthly(3000, '2027-01', rows, 800));
out('4hn same, ask 700', spendWithinMonthly(3000, '2027-01', rows, 700));
const pkg = JSON.parse(fs.readFileSync('org/logo-package.json', 'utf8'));
out('4ht logo package faults', packageFaults(pkg,
  (p) => fs.readFileSync(p, 'utf8'), 580, 1500));
out('4gb', 'no UGC chat or clocks exist to run; see report');
fs.writeFileSync('lab/claude/w-rules-u09/live-run.out.md', log);

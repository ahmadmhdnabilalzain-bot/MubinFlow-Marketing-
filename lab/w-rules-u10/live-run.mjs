// Live run, U10 (LEDGER 4kg): real tools on realistic internal cases.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { conceptLoopProblems } from '../../tools/lib/step-loop.mjs';
import { gatedFetch, withUsage, writeCap, readUsage }
  from '../../tools/lib/usage.mjs';

const say = (k, v) => console.log(`${k}: ${JSON.stringify(v)}`);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'u10-live-'));

// 4kv: the real preview maker, then the real reader.
const out = path.join(tmp, 'preview.jpg');
const pic = 'docs/references/owner-heroes/owner-r1.jpg';
say('4kv mark', execFileSync('node', ['tools/watermark.mjs', 'mark', pic,
  out, '--id', 'INT-u10-demo'], { encoding: 'utf8' }).trim());
say('4kv read', execFileSync('node', ['tools/watermark.mjs', 'read', out],
  { encoding: 'utf8' }).trim());

// 4ku, 4kz, 4kx: a four-approved set from the real concept gate.
const W = ['amber', 'birch', 'cedar', 'dune', 'ember', 'fjord', 'glade',
  'harbor'];
const c = (i, over = {}) => ({ id: `c${i}`, centralIdea: `idea ${W[i]}`,
  headline: `headline ${W[i]}`, message: `message ${W[i]}`,
  leadBelief: `belief ${W[i]}`, statement: `S${i % 3 + 1}`,
  lookAndFeel: `look ${W[i]}`, layout: [`top ${W[i]}`, 'mid', 'end'],
  type: { families: 'f', scale: 's' }, palette: [`AA00${i}0`, '112233'],
  heroTreatment: `hero ${W[i]}`, suite: { live: ['A', 'B'], coming: [],
    how: 'x' }, productAndWork: 'shown', motion: 'm',
  screenIds: [`screen ${W[i]}`], pagePicture: { target: 'full landing page',
    prompt: 'p' }, fit: 'fit', status: i < 5 ? 'approved' : 'rejected',
  rejectedWhy: 'no fit', ...over });
const set = (f = () => ({})) => ({ conceptComments: [],
  landingConcepts: Array.from({ length: 8 }, (_x, i) => c(i, f(i))) });
const gate = (b) => conceptLoopProblems(b, { job: 'client' });
say('4kz full set', gate(set()));
say('4kz four approved', gate(set((i) => (i === 4
  ? { status: 'rejected' } : {}))));
say('4kx misfit approved', gate(set((i) => (i === 2
  ? { fit: 'not fit' } : {}))));

// 4la: the real gateway, no network: refused calls send nothing.
const GEM = 'https://mf-gemini-relay.mubinflow.workers.dev/'
  + 'generativelanguage.googleapis.com/v1beta/models/'
  + 'gemini-4-carbon:generateContent';
const ASK = { method: 'POST', body: JSON.stringify({ contents: [{ parts: [
  { text: 'hi' }] }], generationConfig: { maxOutputTokens: 2000 } }) };
const dir = path.join(tmp, 'internal', 'INT-u10-demo');
fs.mkdirSync(dir, { recursive: true });
writeCap(dir, 0.0001);
const ask = (ctx) => withUsage({ role: 'marketing-analyst', root: tmp, ...ctx },
  () => gatedFetch(GEM, ASK)).catch((e) => e.message);
say('4la no job', await ask({}));
say('4la over cap', await ask({ job: 'INT-u10-demo', step: 'review' }));
say('4la usage lines written', readUsage(dir).length);

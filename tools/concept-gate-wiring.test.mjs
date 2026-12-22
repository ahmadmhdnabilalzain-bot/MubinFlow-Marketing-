// The concept gates of LEDGER 4xr, 4xs, 4xt and 4ya, run through the gate
// registry itself: a rule whose function is right but whose entry is
// unhooked stops nothing, so each entry must refuse a faulty concept.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { CONCEPT_GATES } from './lib/gate-rules-concept.mjs';
import { readFresh } from './lib/concept-select.mjs';

const concept = { id: 'c1', status: 'approved', headline: 'Search first.',
  centralIdea: 'Search and content.', message: '', leadBelief: '',
  heroTreatment: 'SEO audit only.', shows: '', productAndWork: '',
  layout: ['Header'], pagePicture: { prompt: 'One thing.' },
  sectorPattern: 'invented pattern' };
const body = { landingConcepts: [concept] };
const gate = (ledger) => CONCEPT_GATES.filter((g) => g.ledger === ledger
  && g.run);
const faultsOf = (ledger, order) => gate(ledger)
  .flatMap((g) => g.run({ order, body })).join(' | ');

test('4xs: the registry refuses a concept that leaves a brief item out',
  () => {
    assert.match(faultsOf('4xs', { briefItems: ['SEO audit', 'Email'] }),
      /Email/);
  });

test('4xt: the registry refuses a pattern the order never recorded', () => {
  assert.match(faultsOf('4xt', { sectorPatterns: { names: ['Grid'] } }),
    /not one of the sector|sector pattern/);
});

test('4xr: the registry refuses a one-product concept', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gate-wiring-'));
  const brief = path.join(dir, 'client-brief.json');
  fs.writeFileSync(brief, JSON.stringify({ body: {
    offerAndSalesProcess: { heroStock: [
      { product: 'Flow - Insurance', inStock: true },
      { product: 'Flow - Marketing', inStock: true }] },
    serviceLines: [] } }));
  const order = { records: [{ artifact: 'client-brief',
    files: [brief] }] };
  const one = { ...concept, headline: 'Flow - Marketing, done for you.',
    centralIdea: 'Campaigns you approve.' };
  const f = gate('4xr').flatMap((g) => g.run({ order,
    body: { landingConcepts: [one] } })).join(' | ');
  assert.match(f, /4xr|whole offer|one product/);
});

test('4ya: the registry refuses a coming-soon line on a live-only order',
  () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gate-live-'));
    const brief = path.join(dir, 'client-brief.json');
    fs.writeFileSync(brief, JSON.stringify({ body: {
      offerAndSalesProcess: { heroStock: [
        { product: 'Flow - Insurance', inStock: true }] },
      serviceLines: [] } }));
    const order = { records: [{ artifact: 'client-brief',
      files: [brief] }] };
    const soon = { ...concept, shows: 'Legal coming soon.' };
    const f = gate('4ya').flatMap((g) => g.run({ order,
      body: { landingConcepts: [soon] } })).join(' | ');
    assert.match(f, /4ya/);
  });

test('4xt: the card reader drops a card it cannot read as the business',
  async () => {
    const order = { freshEyes: { sector: ['software'], offer: ['system'] } };
    const card = { id: 'card-1', headline: 'Walls built well.',
      idea: 'Building works.', picture: 'A site.' };
    const ask = async () => ({ costUsd: 0, text: JSON.stringify({
      'card-1': { sector: 'Construction firm', offer: 'building works' } }) });
    const r = await readFresh(order, [card], { ask, models: {},
      jobsRoot: fs.mkdtempSync(path.join(os.tmpdir(), 'fresh-')),
      job: 'INT-wiring' });
    assert.deepEqual(r.dropped.map((d) => d.id), ['card-1']);
  });

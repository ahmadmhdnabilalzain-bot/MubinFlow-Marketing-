// A scratch live-3D order and a stubbed model for the interaction step's
// tests: no call leaves the machine and nothing is spent.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { loopConfig } from './gen-loop-config.mjs';

export const OPEN = ['study:monet-100', 'study:igloo-inc',
  'tech:open-3d-threejs#ID', 'tech:open-3d-threejs#ID2', 'part:portal-scene'];

const WHY = 'it shows a press that opens a room and a way back';

/** A selection of real index ids (two techniques read from the index). */
export function selectionOf(list) {
  const tech = list.filter((e) => e.kind === 'technique').slice(0, 2);
  const ids = ['study:monet-100', 'study:igloo-inc', ...tech.map((e) => e.id),
    'part:portal-scene'];
  return { open: ids.map((id) => ({ id, why: WHY })), passed: ['study:floema',
    'study:airtix', 'part:globe'].map((id) => ({ id, why: WHY })) };
}

const idea = (n, id) => ({ id: `i${n}`, own: false, why: WHY,
  does: `the visitor ${['presses the frame', 'drags the light across',
    'walks a row of lenses'][n - 1]} to look closer`,
  answers: 'the workshop opens behind it and the fitting steps appear',
  sources: [id] });

const words = 'the frame rests on sand and turns a little with the light';

export function planOf(extra = {}) {
  const behaviour = (id, trigger, expect = 'change') => ({ id, trigger,
    expect, target: '[data-mf-block="portal-scene"]', what: 'answers' });
  return { ideas: [idea(1, 'study:monet-100'), idea(2, 'study:igloo-inc'),
    idea(3, 'part:portal-scene')], picked: 'i1', reason: WHY,
  tool: { name: 'ready blocks', why: WHY },
  plan: { ...Object.fromEntries(['rest', 'pointer', 'press', 'scroll',
    'enter', 'back', 'phone', 'keyboard', 'reducedMotion', 'lighter']
    .map((f) => [f, words])), fps: { desktop: 60, phone: 30 },
  weightKb: 900 },
  behaviours: [behaviour('p', 'pointer'), behaviour('o', 'press'),
    behaviour('b', 'back'), behaviour('k', 'key'), behaviour('m', 'phone'),
    behaviour('r', 'reduced', 'still')],
  parts: ['portal-scene'], blender: [], needsModule: [],
  used: [{ id: 'study:monet-100', where: 'the way back' }],
  materials: [{ what: 'the frame', from: 'modelled' },
    { what: 'the sand ground', from: 'picture' }], ...extra };
}

/** A scratch order with a picked card, and its ctx. */
export function scratch(t, extra = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ix-order-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const doc = path.join(dir, 'concept.json');
  fs.writeFileSync(doc, JSON.stringify({ body: { landingConcepts: [{ id:
    'card-x', status: 'approved', headline: 'Frames made for your face.',
  motion: 'Scroll brings the frame together.' }] } }));
  const order = { orderId: 'ix-scratch', brand: { name: 'Ghaf' },
    picks: [{ pick: 'card-x' }], motion: { motion: 'live-3d' },
    records: [{ artifact: 'website-concept', kind: 'make', files: [doc] }],
    ...extra };
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify(order));
  return { dir, ctx: { order, file, jobNumber: 'INT-ix' } };
}

/** Deps with the hold lifted (a test's config) and a stub that answers
 * each agent by its task; `answers` overrides by name. */
export function deps(list, answers = {}, held = false) {
  const calls = [];
  const all = { intent: () => ({ feel: 'measured', do: ['try a frame'] }),
    select: () => selectionOf(list), plan: () => planOf(),
    review: () => ({ score: 95, adjustments: [], words: 'It holds up.' }),
    adjust: () => planOf(), have: () => ({ confirmed: true,
      words: 'I have it and follow it.' }),
    rule: () => ({ stands: false, words: 'not good enough to build' }),
    ...answers };
  const name = (task) => [['intent', 'Before any technique'],
    ['select', 'Choose by meaning'], ['plan', 'Plan the live 3D'],
    ['review', 'You did not write'], ['adjust', 'Apply every adjustment'],
    ['rule', 'Rule on this talk'], ['have', 'Say whether you have']]
    .find(([, head]) => task.startsWith(head))[0];
  const config = loopConfig();
  return { calls, live: true, loop: { ...config,
    reviewHold: { ...config.reviewHold, held, lifts: [] } },
  ask: async (c) => {
    const n = name(c.task);
    calls.push({ name: n, model: c.model, actions: c.actions });
    return { text: JSON.stringify(all[n](calls)), costUsd: 0.01 };
  } };
}

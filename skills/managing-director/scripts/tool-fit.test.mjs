import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fit, fitAll } from './tool-fit.mjs';

const plan = { forClients: true, modify: false, resell: false,
  needEe: false, removeBranding: false };

test('a permissive tool run for clients is fine', () => {
  const r = fit({ name: 'kuma', kind: 'permissive' }, plan);
  assert.equal(r.verdict, 'ok');
  assert.deepEqual(r.findings, []);
});

test('a source-available tool run for clients stops', () => {
  const r = fit({ name: 'x', kind: 'source-available' }, plan);
  assert.equal(r.verdict, 'stop');
  assert.match(r.findings[0], /not open source/);
});

test('edge: changed network-copyleft code is a check, not a stop', () => {
  const t = { name: 'crm', kind: 'network-copyleft' };
  assert.equal(fit(t, { ...plan, modify: true }).verdict, 'check');
  assert.equal(fit(t, plan).verdict, 'ok');
});

test('edge: removing attribution stops; paid parts need the owner', () => {
  const t = { name: 'sig', kind: 'network-copyleft', attribution: true,
    eeParts: true };
  const r = fit(t, { ...plan, removeBranding: true, needEe: true });
  assert.equal(r.verdict, 'stop');
  assert.equal(r.findings.length, 2);
  assert.equal(fitAll([t, t], plan).length, 2);
});

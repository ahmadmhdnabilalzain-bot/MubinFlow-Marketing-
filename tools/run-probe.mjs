#!/usr/bin/env node
// Runs one tools channel's probe and hands its talks to probeFaults,
// as talk-channels.test.mjs does, so that one failing probe does not
// hide the rest. node tools/run-probe.mjs <channel-id>
import fs from 'node:fs';
import { probeFaults } from './talk-probes/shape.mjs';
import { probeFile } from './lib/talk-channels.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const id = process.argv[2];
const row = JSON.parse(fs.readFileSync(`${ROOT}org/talk-channels.json`,
  'utf8')).channels.find((r) => r.id === id);
const probe = (await import(probeFile(ROOT, id))).default;
const faults = probeFaults(id, await probe(), row.rounds);
console.log(faults.length ? faults.join('; ') : 'ok');

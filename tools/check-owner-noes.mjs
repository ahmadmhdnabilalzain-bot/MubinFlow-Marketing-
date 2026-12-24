#!/usr/bin/env node
/** Fails when a standing no of the owner has no block, when the named
 * function is not there, when its attempt does not run or is not
 * refused, or when a new ledger entry was not read for one (LEDGER
 * 5bc). No attempt sends a paid request. */
import { readFileSync } from 'node:fs';
import { loadNoes, loadRead, shapeFaults, ledgerFaults,
  attemptFaults } from './lib/owner-noes.mjs';

const root = process.cwd();
const today = new Date().toISOString().slice(0, 10);
const noes = loadNoes(root);
const shape = shapeFaults(noes, root, today);
const faults = [...shape,
  ...ledgerFaults(readFileSync('LEDGER.md', 'utf8'), noes,
    loadRead(root), today),
  ...(shape.length ? [] : attemptFaults(noes, root))];
for (const f of faults) console.error(`  ${f}`);
const blocked = noes.filter((e) => e.block).length;
console.log(`owner noes: ${noes.length} stand, ${blocked} with a block, `
  + `${noes.length - blocked} without, ${faults.length} fault(s)`);
process.exit(faults.length ? 1 : 0);

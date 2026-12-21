// The shipped sample compositions are finished pieces (LEDGER 4ae): each
// one passes the same gate the delivery route runs on a final.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { validateComposition } from '../src/validate';

const DIR = path.resolve(__dirname, '../compositions');

describe('the shipped sample compositions', () => {
  for (const f of fs.readdirSync(DIR).filter((x) => x.endsWith('.json'))) {
    it(`${f} passes the finished gate`, () => {
      const raw = JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'));
      const v = validateComposition(raw, { finished: true });
      expect(v.ok ? [] : v.refusals.map((r) => r.message)).toEqual([]);
    });
  }
});

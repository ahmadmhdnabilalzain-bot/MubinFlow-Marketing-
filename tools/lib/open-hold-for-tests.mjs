// Test-only: points MF_JUDGING_HOLD_FILE at an open fixture so a test
// that runs a judge with stubs gets past the owner's hold (4oj, 4ok).
// A test of the hold itself sets its own fixture. Never imported by a
// tool; the real run reads org/judging-hold.json.
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const OPEN = path.resolve(path.dirname(fileURLToPath(
  import.meta.url)), '..', 'fixtures', 'judging-open.json');
process.env.MF_JUDGING_HOLD_FILE = OPEN;

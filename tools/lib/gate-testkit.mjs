// Test-only: opens the pre-make gate in code for a test run (4tr).
// No environment variable does this; only a test file imports it.
import { standInRecords } from './guide-gate.mjs';
import { injectGate, openGate } from './pre-make.mjs';

// Stand-in providers make nothing: the maker guide records (5aw) are
// stood in for too.
export const openForTests = () => {
  injectGate(openGate());
  standInRecords(true);
};
openForTests();

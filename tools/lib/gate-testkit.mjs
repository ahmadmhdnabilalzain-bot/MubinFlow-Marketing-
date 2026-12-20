// Test-only: opens the pre-make gate in code for a test run (4tr).
// No environment variable does this; only a test file imports it.
import { injectGate, openGate } from './pre-make.mjs';

export const openForTests = () => injectGate(openGate());
openForTests();

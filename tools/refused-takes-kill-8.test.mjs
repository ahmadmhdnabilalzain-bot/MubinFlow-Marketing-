// The go-on of a refused picture buys exactly one take, however the run
// dies on the way: every write, in eight parts.
import './lib/ts-load.mjs';
import { test } from 'node:test';
import { killedAt } from './lib/refused-kill-testkit.mjs';

test('killed at a write of the go-on: exactly one take, part 8',
  () => killedAt(8, 8));

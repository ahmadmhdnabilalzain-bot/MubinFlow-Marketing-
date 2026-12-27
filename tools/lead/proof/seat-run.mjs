// Puts the stand-in seats in place of the model program.
import './ts-load.mjs';
import { useSpawn } from './claude-spawn.mjs';
import { fakeSeat } from './door-ab-fake.mjs';
import { answer } from './proof-seats.mjs';

useSpawn(fakeSeat(answer));

// One real command of a walked run (lib/paid-walk-kit.mjs): `card` the card
// preview, `social` one social picture through its loop, `site` the
// website concept pictures step. Only the model command and the network
// are stand-ins; the paid doors are the product's own.
import 'tsx';
import '../lib/ts-load.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { PNG } from '../lib/preview-testkit.mjs';
import { standInNetwork } from './walk-network.mjs';
import { command } from '../lib/paid-answers.mjs';
import { jobHome } from '../lib/job-home.mjs';

const [kind, root] = process.argv.slice(2);
standInNetwork(process.env.WALK_LOG);
const { writeCap } = await import('../lib/usage.mjs');
writeCap(jobHome(path.join(root, 'jobs'), 'INT-walk'), 100);
const run = await import(`./walk-${kind}.mjs`);
// what only the command knows, for the stand-in model
fs.writeFileSync(process.env.WALK_FIX, JSON.stringify(await run.fix()));
await command(() => run.default({ root, png: PNG }));

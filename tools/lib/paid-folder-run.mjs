// One paid ask of one order in its own process, for paid-folder.test.mjs:
// the maker is a line in a log. Argv: jobs root, jobs folder asked, log.
import fs from 'node:fs';
import { paidCall } from './paid-call.mjs';
import { atPlace } from './paid-place.mjs';
import { jobDir, withUsage } from './usage.mjs';

const [root, asked, log] = process.argv.slice(2);
const got = await withUsage({ job: 'INT-folder', root,
  service: 'website' }, () => atPlace('p',
  () => paidCall({ jobs: asked, key: 'aa', piece: 'p', kind: 'json',
    look: async () => ({}), send: async () => {
      fs.appendFileSync(log, 'sent\n');
      return { done: [Buffer.from('{}')] };
    } })));
process.stdout.write(got.state);

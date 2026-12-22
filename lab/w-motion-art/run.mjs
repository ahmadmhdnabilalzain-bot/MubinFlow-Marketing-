// A lab render of the art film through the app's own render route: the
// direction seat, the designed sound, the studio. No review seat, no
// picture. Run: node --import tsx lab/w-motion-art/run.mjs <work folder>
import '../../tools/lib/ts-load.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { storyFaults } from '../../tools/lib/social-story.mjs';
import { motionReasons, makeFilm } from '../../tools/lib/social-film.mjs';
import { withUsage } from '../../tools/lib/usage.mjs';
import { story } from './story.mjs';

const root = path.resolve(import.meta.dirname, '../..');
const work = process.argv[2];
const kept = JSON.parse(fs.readFileSync(path.join(root, 'jobs',
  'mubinflow-social-1', 'records', 'social-brand',
  'mubinflow-social-1_2Fmubinflow-social-1.json'), 'utf8')).value;
const w = { kind: 'reel', motion: { story } };
const facts = 'MubinFlow - Insurance Brokers. Book a demo.';
console.log('story', storyFaults(w.motion, { facts }));
console.log('reasons', await motionReasons(w, undefined, undefined, facts));
const film = await withUsage({ job: 'INT-motion-art-lab', step: 'art-film', root: path.join(work, 'jobs') },
  () => makeFilm({ w, id: 'p2', dir: work, brand: kept }));
console.log(JSON.stringify(film, null, 1));

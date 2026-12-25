// A finish run on real lavfi shots of different grade and level, with
// the real finish doors (edit package) and fake fal doors: shared by
// the cases of the test and the free proof. Run under tsx.
import { makeGenFilm } from './social-genfilm.mjs';
import { finishPorts } from './social-genfilm-finish-ports.mjs';
import { clip, proofPorts, tmpdir, tone } from './genfilm-proof-doors.mjs';

const WARM = 'eq=brightness=0.08:saturation=1.3,colorbalance=rs=0.3:bs=-0.3';
const COOL = 'eq=brightness=-0.22:gamma=0.8,colorbalance=rs=-0.3:bs=0.35';
// shot 1 warm and quiet, shot 2 cool, dark and loud
const SHOTS = [{ filter: WARM, vol: 0.02 }, { filter: COOL, vol: 0.9 }];
const film = { shots: [{ scene: 'A tray of loaves', seconds: 3 },
  { scene: 'The counter at dusk', seconds: 3 }] };

export async function made(withScore) {
  const log = []; const dir = tmpdir('finish-');
  const shot = (a, n) => clip({ secs: a.seconds, ...SHOTS[n - 1] });
  const music = withScore ? async ({ seconds }) => ({ bytes: tone(
    seconds, 330), costUsd: 0.0025 }) : undefined;
  const fin = await finishPorts({ music,
    musicPlanInPlace: true });
  const d = { ...proofPorts(log, { shot }), ...fin };
  const f = withScore ? { ...film, score: { prompt: 'Calm oud, warm '
    + 'morning' } } : film;
  const r = await makeGenFilm({ w: { film: f }, plate: Buffer.from('p'),
    id: 'p1', dir, d });
  return { r, dir, log };
}


// One channel's probe under a planted ruling, in a process of its own.
// Prints one line: PLANT {ruled, reached, files, talk, error}.
import 'tsx';
import { seen } from './plant.mjs';
import { mute } from './mute.mjs';
import { misnamed, unrowed } from './shelf.mjs';

const [id] = process.argv.slice(2);
let talk;
let error;
try {
  const probe = (await import(`./${id}.mjs`)).default;
  talk = (await probe()).third;
} catch (e) {
  error = `${e.name}: ${e.message}`.slice(0, 300);
}
process.stdout.write(`PLANT ${JSON.stringify({ ruled: seen.ruled,
  reached: seen.reached, calls: seen.calls, refused: seen.refused,
  step: seen.step?.slice(0, 20000),
  again: seen.again?.slice(0, 20000), remade: seen.remade,
  second: seen.second, third: seen.third?.slice(0, 200),
  open: seen.open, channels: seen.channels, asks: seen.asks,
  opened: seen.opened, ruledMade: seen.ruledMade,
  after: seen.after, ruledOn: seen.ruledOn, lost: seen.lost,
  mute: { ...mute, via: [...mute.via] }, remade: seen.remade,
  sample: seen.made.slice(0, 2), ends: seen.ends, rows: seen.rowsLeft,
  misnamed, unrowed, released: seen.released, told: seen.told, left: seen.left,
  rows0: seen.rows0, team0: seen.team0, self: seen.self,
  third: seen.third?.slice(0, 160),
  made: seen.made.slice(0, 4),
  end: seen.end, fresh: seen.fresh,
  files: [...seen.files], at: [...seen.at], error,
  talk: talk && { stands: talk.stands, acted: talk.acted,
    state: talk.state, ruler: talk.ruler,
    asker: talk.asker } })}\n`);
process.exit(0);

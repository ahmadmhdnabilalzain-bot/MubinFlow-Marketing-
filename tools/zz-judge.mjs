import { planted } from './lib/talk-rows.mjs';
import { yesFault } from './lib/talk-unhad-verdict.mjs';
for (const mode of ['unhad1', 'unhad2', 'stop1', 'stop2', 'late1', 'late2']) {
  const r = await planted('rule-read', mode);
  console.log(mode, JSON.stringify({ step: r.step?.slice(0, 50),
    again: r.again?.slice(0, 50), remade: r.remade, released: r.released,
    fault: /^(stop|late)/.test(mode) ? yesFault(r, mode) ?? '' : '',
    error: r.error }));
}

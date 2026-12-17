// LEDGER 4mq: a council run resumes from its last finished round. Each
// answer a seat gives is filed under `<run-dir>/answers/` by the seat,
// the round and a hash of the question it was given (system and prompt,
// so any change of the order or of an earlier answer is a new key). A
// run again of the same order reads what is filed and pays only for the
// asks it does not have. A failed ask is never filed.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const keyOf = (m, a) => crypto.createHash('sha256').update(
  `${m.id}\n${a.phase}\n${a.system}\n${a.prompt}`).digest('hex');

/** The same seats, each answering from the filed answers when it can.
 * `stats.hits` counts answers read, `stats.asked` those paid for. */
export function resumable(members, dir) {
  const stats = { hits: 0, asked: 0 };
  const where = path.join(dir, 'answers');
  fs.mkdirSync(where, { recursive: true });
  const wrapped = members.map((m) => ({ ...m,
    async ask(a) {
      const f = path.join(where, `${m.id}-${a.phase}-${
        keyOf(m, a).slice(0, 24)}.json`);
      if (fs.existsSync(f)) {
        const g = JSON.parse(fs.readFileSync(f, 'utf8'));
        stats.hits += 1;
        return { text: g.text, costUsd: 0,
          ...(g.filesRead === undefined ? {} : { filesRead: g.filesRead }) };
      }
      const r = await m.ask(a);
      stats.asked += 1;
      const tmp = `${f}.tmp`;
      fs.writeFileSync(tmp, JSON.stringify({ text: r.text,
        costUsd: r.costUsd, filesRead: r.filesRead }));
      fs.renameSync(tmp, f);
      return r;
    } }));
  return { members: wrapped, stats };
}

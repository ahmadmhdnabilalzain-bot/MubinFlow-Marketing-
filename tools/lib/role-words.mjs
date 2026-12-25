// What a seat is told of itself in a talk or a hand-over: the role
// section of its agent file (who it is, its manager, what it makes and
// must never do). No pack is read (LEDGER 5dt).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..');

export function roleWords(id, root = ROOT) {
  const text = fs.readFileSync(path.join(root, 'agents', id, 'agent.md'),
    'utf8');
  const a = text.indexOf('\n## Your role\n');
  const b = text.indexOf('\n## Order of rules\n', a);
  if (a < 0 || b < 0) throw new Error(`agents/${id}/agent.md has no role `
    + 'section');
  return text.slice(a + 1, b).trim();
}

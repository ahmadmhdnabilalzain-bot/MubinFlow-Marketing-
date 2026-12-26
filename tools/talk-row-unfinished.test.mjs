// A row that only says a talk is held dies with the talk, whoever filed it.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileHeld } from './lib/held-file.mjs';
import { rowClosed } from './lib/talk-row.mjs';
import { atHome, fromList } from './lib/talk-home.mjs';
import { noteTalk } from './lib/talk-unfinished.mjs';

const ID = 'J-1/a';
const open = { id: ID, channel: 'direction', turns: [], to: 'copywriter',
  asker: 'creative-director', ruler: 'managing-director', state: 'open',
  question: 'Usable?' };

test('held through unfinished(), closed by the door: no row left',
  async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'unf-'));
    const file = path.join(dir, 'order.json');
    fs.writeFileSync(file, '{"jobNumber":"J-1"}');
    const rows = () => JSON.parse(fs.readFileSync(file, 'utf8')).approvals
      ?? [];
    noteTalk(open, { file, order: 'J-1' }, ID);
    fileHeld(file, { order: 'J-1', matter: ID, talk: ID, owner: 'door',
      seat: 'copywriter', why: 'direction is held: not confirmed' });
    fileHeld(file, { order: 'J-1', matter: ID, seat: 'web-developer',
      why: 'no build is left' });
    const talks = atHome([open], { file, job: 'J-1' });
    fromList(talks, open);
    rowClosed(open);
    assert.deepEqual(rows().map((r) => r.why), ['No build is left.']);
  });

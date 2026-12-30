// A file of a chat that waits for its reading, or that the reader gave
// no answer on, is not filed as an older upload: nothing empty is kept
// of it, and it is read another time.
import test from 'node:test';
import assert from 'node:assert/strict';
import { memoryRecords } from '../packages/worker-service/src/records.ts';
import { readDossier } from './lib/client-dossier.mjs';
import { fileOldUploads } from './lib/client-dossier-store.mjs';

const doc = (name, extra) => ({ name, ref: `files/${name}`, read: false,
  at: '2026-12-30T10:00:00Z', summary: '', ...extra });
const store = (uploads) => ({ get: async () => ({
  ok: true, record: { order: 'w1', uploads } }) });
const sweep = async (uploads, text) => {
  const records = memoryRecords();
  const asked = [];
  await fileOldUploads({ store: store(uploads), records, client: 'a',
    read: async () => new TextEncoder().encode('x'),
    text: async (bytes, name) => { asked.push(name); return text; },
    ask: async () => null });
  return { asked,
    filed: (await readDossier(records, 'a')).documents.length };
};

test('a waiting file is left for its reading', async () => {
  const got = await sweep([doc('notes.txt', { waiting: true })], 'words');
  assert.deepEqual(got, { asked: [], filed: 0 });
});

test('a file the reader gave no answer on is not filed', async () => {
  const got = await sweep([doc('notes.txt')], null);
  assert.deepEqual(got, { asked: ['notes.txt'], filed: 0 });
});

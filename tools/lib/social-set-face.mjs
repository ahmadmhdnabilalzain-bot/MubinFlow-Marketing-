// A set shows one invented person. Where that person was replaced after
// posts had passed with them, the set waits under one row, answered
// "remake them" or "two people are meant". Nothing is bought meanwhile.
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';

const fileIn = (dir) => path.join(dir, 'set-face.json');

export const askFace = (dir, posts) => writeAtomic(fileIn(dir),
  JSON.stringify({ posts, at: new Date().toISOString() }));

const asked = (dir) => (fs.existsSync(fileIn(dir))
  ? JSON.parse(fs.readFileSync(fileIn(dir), 'utf8')) : null);

/** The senior seat's answer for a post of a set that waits, or null. */
export function faceHeld(dir, job) {
  const was = asked(dir);
  if (!was) return null;
  const why = `the set's person was replaced; passed with the old one: ${
    was.posts.join(', ')}. Answer: remake them, or two people are meant`;
  return { ok: false, held: true, reasons: [why], rows: [{ order: job,
    matter: `set-face/${was.posts.join(',')}`, why, at: was.at }] };
}

/** "Remake them" unmakes the named posts, so each is bought once more
 * when it is next judged; either answer ends the wait. */
export function faceAnswered(dir, { remake }) {
  for (const id of (remake && asked(dir)?.posts) || []) {
    const file = path.join(dir, `${id}.json`);
    const w = JSON.parse(fs.readFileSync(file, 'utf8'));
    writeAtomic(file, JSON.stringify({ ...w, unmade: true }));
    fs.rmSync(path.join(dir, `${id}-art.png`), { force: true });
  }
  fs.rmSync(fileIn(dir), { force: true });
}

// A whole prepared list for the gate's tests, its picture files written
// beside the piece. Stand-in bytes: the gate checks that a file is there.
import fs from 'node:fs';
import path from 'node:path';
import { readRecord } from './social-genfilm-models.mjs';

/** A copy of the model record with a kept result for the whole list's
 * medium shots, which every shot needs (5av). Never the repository's. */
export function keptRecord(file) {
  const rec = readRecord();
  rec.entries.push({ id: 'kit-medium', shot: { framing: 'medium' },
    models: ['muse_video_2_0', 'happy_wan'], moreReal: 'muse_video_2_0',
    judge: 'a stand-in', clips: 1, real: [], fake: [] });
  fs.writeFileSync(file, `${JSON.stringify(rec, null, 1)}\n`);
}

/** A PNG header of that size: all the gate reads. */
export function header(w, h) {
  const b = Buffer.alloc(33);
  b.writeUInt32BE(0x89504e47, 0);
  b.writeUInt32BE(w, 16);
  b.writeUInt32BE(h, 20);
  return b;
}

export function wholeList(dir) {
  for (const f of ['cast.png', 'place.png', 'prop.png']) {
    fs.writeFileSync(path.join(dir, f), header(90, 160));
  }
  fs.writeFileSync(path.join(dir, 'test.mp4'), 'file');
  return {
    aspect: '9:16',
    beatSheet: { kind: 'social', pace: 'the line in the first 2 s' },
    story: [{ line: 'The first loaves come out', place: 'bakery counter' }],
    look: { light: 'the window', colour: 'brown and cream',
      lens: '35 mm, walking', texture: 'light grain' },
    storyboard: [{ beat: '1', who: 'the baker', size: 'medium',
      camera: 'at the counter' }],
    cast: [{ role: 'baker', sheet: 'cast.png' }],
    clothes: [{ who: 'baker', wear: 'dark shirt and apron' }],
    places: [{ name: 'counter', picture: 'place.png' }],
    props: [{ name: 'loaf tray', use: 'slid onto the counter',
      pictures: ['prop.png'] }],
    shotList: ['s1', 's2'].map((shot) => ({ shot, action: 'one action',
      camera: 'one move', framing: 'medium', person: false,
      model: 'muse_video_2_0', reason: 'no face in question',
      lens: '35 mm', sound: { music: 'none', speech: shot === 's1'
        ? 'the line, English' : 'none' }, blender: { none: 'still camera' },
      refs: [{ name: 'speaker', job: 'the face' }] })),
  };
}

/** A judged test take, filed where only the flow files it. */
export function filedTake(dir, id = 'p1', over = {}) {
  fs.writeFileSync(path.join(dir, `${id}-made-parts.json`),
    JSON.stringify({ testTake: [{ files: [{ model: 'muse_video_2_0',
      file: 'test.mp4' }], pass: true, judged: 'face, light and acting',
    shot: { framing: 'medium' }, ...over }] }));
}

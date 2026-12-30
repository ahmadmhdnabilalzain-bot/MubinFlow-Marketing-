// Fake doors of the parts maker: the whole list as the producer would
// write it (no file names), pictures as 9:16 headers, verdicts that
// pass. Every call is logged; nothing is sent.
import { marking, sending } from './paid-mark.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { header, wholeList } from './genfilm-prepared-kit.mjs';
import { lookingOnly } from './paid-place.mjs';

/** The writer's text list: a whole list without any file or take. */
export function textList(tmpDir, over = {}) {
  const list = wholeList(fs.mkdtempSync(path.join(tmpDir, 'kit-')));
  for (const c of list.cast) delete c.sheet;
  for (const p of list.places) delete p.picture;
  for (const p of list.props) delete p.pictures;
  for (const [i, e] of list.shotList.entries()) {
    Object.assign(e, { end: 'the baker stands at the counter', direction:
      'left to right', eyeline: 'to the lens', place: 'counter',
    hardest: i === 1, placement: 'centre',
    refs: [{ name: 'baker', job: 'the face and clothes' },
      { name: 'counter', job: 'the room' },
      { name: 'loaf tray', job: 'the tray' }] });
  }
  return { ...list, ...over };
}

export function partsDoors(log, { list, picture, judge, verdict, scene,
  price = 0.1, talk } = {}) {
  const note = (name, arg) => log.push({ name, arg });
  return {
    price,
    ...(talk && { talk }),
    async write(task) {
      note('write', task);
      const got = typeof list === 'function' ? list(task) : list;
      return JSON.stringify(got);
    },
    async picture(a) {
      // a fake door keeps nothing: a take only looked for is not there
      const look = lookingOnly();
      if (look) {
        look.none = true;
        throw new Error('nothing is on file for this take');
      }
      // the send is marked as it leaves, as the real door marks it
      const { got } = await marking(() => {}, async () => {
        sending();
        note('picture', a);
        return picture?.(a) ?? { bytes: header(90, 160), costUsd: price };
      });
      return got;
    },
    async judge(a) {
      note('judge', a);
      return judge?.(a) ?? { believed: true, change: '' };
    },
    async choose(a) {
      note('choose', a);
      return 0;
    },
    async verdict(a) {
      note('verdict', a);
      return verdict?.(a) ?? { pass: true, judged: 'face and light hold' };
    },
    async scene(a) {
      note('scene', a);
      if (scene) return scene(a);
      const file = `${a.id}-block-${a.shot}.mp4`;
      fs.writeFileSync(path.join(a.dir, file), 'grey');
      return { file };
    },
  };
}

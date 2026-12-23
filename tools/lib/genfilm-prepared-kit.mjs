// A whole prepared list for the gate's tests, its picture files written
// beside the piece. Stand-in bytes: the gate checks that a file is there.
import fs from 'node:fs';
import path from 'node:path';

export function wholeList(dir) {
  for (const f of ['cast.png', 'place.png', 'prop.png', 'test.mp4']) {
    fs.writeFileSync(path.join(dir, f), 'file');
  }
  return {
    story: [{ line: 'The first loaves come out', place: 'bakery counter' }],
    look: { light: 'the window', colour: 'brown and cream',
      lens: '35 mm, walking', texture: 'light grain' },
    storyboard: [{ beat: '1', who: 'the baker', size: 'medium',
      camera: 'at the counter' }],
    cast: [{ role: 'baker', sheet: 'cast.png' }],
    clothes: [{ who: 'baker', wear: 'dark abaya and apron' }],
    places: [{ name: 'counter', picture: 'place.png' }],
    props: [{ name: 'loaf tray', use: 'slid onto the counter',
      pictures: ['prop.png'] }],
    shotList: ['s1', 's2'].map((shot) => ({ shot, action: 'one action',
      camera: 'one move', framing: 'medium', person: false,
      model: 'muse_video_2_0', reason: 'no face in question' })),
  };
}

/** A judged test take, filed where only the flow files it. */
export function filedTake(dir, id = 'p1', over = {}) {
  fs.writeFileSync(path.join(dir, `${id}-made-parts.json`),
    JSON.stringify({ testTake: [{ files: [{ model: 'muse_video_2_0',
      file: 'test.mp4' }], pass: true, judged: 'face, light and acting',
    shot: { framing: 'medium' }, ...over }] }));
}

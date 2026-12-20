// Builds the proof compositions: two plate pictures joined by each of
// the five filter joins, one composition per kind (1080x1920, 30 fps).
import fs from 'node:fs';
import { FX_CASES } from '../../../../packages/studio/src/families/joins-fx/cases.ts';

const A = '../../../../packages/studio/assets';
const AT = 12;
const TAIL = 14;
const PICK = ['ripple water', 'liquid spill', 'slices rows', 'iris open',
  'checker wave'];
const pic = (id, src, from, to) => ({ id, component: 'picture', from, to,
  props: { source: src, push: 1 } });

for (const c of FX_CASES.filter((x) => PICK.includes(x.name))) {
  const frames = AT + c.frames + TAIL;
  const comp = {
    title: `Filter join proof ${c.kind}`,
    canvas: { width: 1080, height: 1920, fps: 30, frames },
    safe: { top: 269, bottom: 672, left: 65, right: 65 },
    fonts: [{ id: 'plex', lang: 'en', weight: 400, scale: 1,
      file: `${A}/fonts/IBMPlexSans-Regular.woff2` }],
    sources: [{ id: 'villa', kind: 'photograph',
      path: `${A}/media/villa.jpg` },
    { id: 'sky', kind: 'photograph', path: `${A}/media/skyline.jpg` }],
    tracks: [{ id: 't', clips: [pic('a', 'sky', 0, AT + c.frames - 1),
      pic('b', 'villa', AT, frames - 1)] }],
    joins: [{ id: 'j', kind: c.kind, out: 'a', in: 'b', at: AT,
      frames: c.frames, props: c.props }],
  };
  fs.writeFileSync(`comp-${c.kind}.json`, JSON.stringify(comp, null, 2));
}

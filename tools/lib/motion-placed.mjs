// The website motion step's files as they stand in the built site (LEDGER
// 5bb): the desktop film, the phone film and the still are all there, and
// a page places them as asked: the still first, the film loaded only when
// wanted, the phone its own file. Checked here, not only asked of the
// builder.
import fs from 'node:fs';
import path from 'node:path';

const FAULT = 'website-build: ';

const attr = (tag, name) => new RegExp(`\\s${name}\\s*=\\s*["']([^"']*)`,
  'i').exec(tag)?.[1];
const has = (tag, name) => new RegExp(`\\s${name}(?=[\\s=/>])`, 'i')
  .test(tag);
const named = (ref, name) => ref !== undefined
  && path.posix.basename(ref) === name;

/** Why one <video> does not place [desk, phone, still]. */
function tagFaults(video, [desk, phone, still]) {
  const tag = /<video\b[^>]*>/i.exec(video)[0];
  const sources = video.match(/<source\b[^>]*>/gi) ?? [];
  const of = (name) => sources.find((s) => named(attr(s, 'data-src'), name));
  return [!named(attr(tag, 'poster'), still) && 'no still as its poster',
    attr(tag, 'preload') !== 'none' && 'not preload="none"',
    !has(tag, 'controls') && 'no controls',
    has(tag, 'autoplay') && 'it has autoplay',
    !/max-width/.test(attr(of(phone) ?? '', 'media') ?? '')
      && 'no source gives a small screen the phone file',
    !of(desk) && 'no source gives the desktop file'].filter(Boolean);
}

/** `files`: the built files' paths by name. `record`: the motion step's
 * [desk, phone, still] as `{ name, sha }`; `built`: the shas built. */
export function motionPlaced(all, record, built) {
  const lost = record.filter((f) => !built.has(f.sha));
  if (lost.length) {
    return lost.map((f) => `${FAULT}${f.name} of the motion step is not in `
      + 'the build');
  }
  const names = record.map((f) => f.name);
  const texts = all.filter((f) => /\.(html|m?js)$/i.test(f))
    .map((f) => fs.readFileSync(f, 'utf8'));
  const videos = texts.flatMap((t) => t
    .match(/<video\b[\s\S]*?<\/video>/gi) ?? [])
    .filter((v) => v.includes(names[0]));
  if (!videos.length) return [`${FAULT}no <video> shows ${names[0]}`];
  const out = videos.flatMap((v) => tagFaults(v, names)
    .map((x) => `${FAULT}the film: ${x}`));
  if (!texts.some((t) => /dataset\.src|getAttribute\(\s*['"]data-src/
    .test(t))) out.push(`${FAULT}nothing loads the film's data-src`);
  return [...new Set(out)];
}

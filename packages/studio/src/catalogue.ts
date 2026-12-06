// The catalogue: pack knowledge generated from the components' own
// metadata, so the pack cannot drift from what the studio does.
import type { ComponentDef } from './component';
import type { PropSpec } from './props';
import { isOptional } from './props';
import { MARKETING_STUDIO_FONT_PAIR as FONTS } from './fonts';
import { FAMILIES } from './families';
import { COMPONENT_LIST } from './registry';
import { validateComposition, format } from './validate';

const WIDTH = 78;

export function wrap(text: string, indent = '', first = indent): string {
  const lines: string[] = [];
  let cur = first;
  for (const word of text.split(/\s+/)) {
    if (cur.trim() && cur.length + word.length + 1 > WIDTH) {
      lines.push(cur);
      cur = indent;
    }
    cur += (cur.trim() ? ' ' : '') + word;
  }
  lines.push(cur);
  return lines.join('\n');
}

function typeOf(s: PropSpec): string {
  switch (s.kind) {
    case 'num': case 'int': {
      const lo = s.min !== undefined ? `${s.min}` : '';
      const hi = s.max !== undefined ? `${s.max}` : '';
      const kind = s.kind === 'int' ? 'whole number' : 'number';
      return lo || hi ? `${kind}, ${lo} to ${hi}` : kind;
    }
    case 'enum': return `one of ${(s.options ?? []).join(' | ')}`;
    case 'ease': return 'an easing name, see the list above';
    case 'text': return 'text {text, lang}';
    case 'texts': return 'list of text {text, lang}, 1 or 2';
    case 'words': return 'list of {text, lang, from, to}';
    case 'color': return 'colour #rrggbb';
    case 'source': return 'source id';
    case 'bool': return 'true or false';
    default: return 'text';
  }
}

function propLine(s: PropSpec): string {
  const dflt = s.def !== undefined ? `, default ${JSON.stringify(s.def)}`
    : isOptional(s) ? ', optional' : ', required';
  return wrap(`${s.desc}`, '  ', `- \`${s.name}\` (${typeOf(s)}${dflt}):`);
}

/** The example as a clip, written the way a composition holds it. */
export function exampleClip(def: ComponentDef): string {
  const ex = def.meta.example;
  const clip = { id: 'example', component: def.meta.id, from: ex.from,
    to: ex.to, props: ex.props };
  return JSON.stringify(clip, null, 2).split('\n')
    .map((l) => (l.length > 76 ? l.replace(/^(\s*)("text": )/, '$1$2') : l))
    .join('\n');
}

/** A worked example must be a valid composition: refuse to write if not. */
export function checkExample(def: ComponentDef): void {
  const sources = [{ id: 'scene', kind: 'photograph', path: 'scene.jpg' }];
  const props = { ...def.meta.example.props };
  if (def.props.some((s) => s.kind === 'source')) props.source = 'scene';
  const v = validateComposition({
    canvas: { width: 1080, height: 1920, fps: 30, frames: 240 },
    safe: { top: 269, bottom: 672, left: 65, right: 65 },
    fonts: [{ id: 'f', lang: 'en', weight: 700, file: 'f.woff2' },
      { id: 'g', lang: 'ar', weight: 700, file: 'g.woff2' }],
    sources,
    tracks: [{ id: 'main', clips: [{ id: 'example',
      component: def.meta.id, from: def.meta.example.from,
      to: def.meta.example.to, props }] }],
  });
  if (!v.ok) {
    throw new Error(`example of ${def.meta.id} is refused: `
      + v.refusals.map(format).join('; '));
  }
}

function section(def: ComponentDef): string {
  checkExample(def);
  const m = def.meta;
  return [
    `## ${m.id}`, '',
    wrap(`Use for: ${m.purpose}`),
    wrap(`Never for: ${m.notFor}`),
    `Languages: ${m.languages.join(' and ')}.`, '',
    'Properties:', '', ...def.props.map(propLine), '',
    `Worked example (frames ${m.example.from} to ${m.example.to}):`, '',
    '```json', exampleClip(def), '```', '',
  ].join('\n');
}

export const FAMILY_TITLES: Record<string, string> = Object.fromEntries(
  FAMILIES.map((f) => [f.id, f.title]));

const MAX_LINES = 270;

/** Splits a family into files of about 300 lines at section edges. */
function familyDocs(family: string, defs: ComponentDef[]): string[][] {
  const parts: ComponentDef[][] = [[]];
  let lines = 0;
  for (const d of defs) {
    const n = section(d).split('\n').length;
    if (lines + n > MAX_LINES && lines > 0) {
      parts.push([]);
      lines = 0;
    }
    (parts[parts.length - 1] as ComponentDef[]).push(d);
    lines += n;
  }
  return parts.map((p) => p.map((d) => d.meta.id));
}

function familyDoc(family: string, defs: ComponentDef[], part: string)
  : string {
  return [
    `# Studio catalogue: ${FAMILY_TITLES[family] ?? family}${part}`, '',
    wrap('Generated from the components of packages/studio by `npm run '
      + 'gen`. Do not edit by hand. How to write a composition is in '
      + '[the catalogue](studio-catalogue.md).'), '',
    ...defs.map(section),
  ].join('\n').replace(/\n{3,}/g, '\n\n').trimEnd() + '\n';
}

const familyFile = (f: string, n = 0): string => (n === 0
  ? `studio-catalogue-${f}.md` : `studio-catalogue-${f}-${n + 1}.md`);

function fontsText(): string {
  const head = wrap(`Tested pair: ${FONTS.family} (${FONTS.licence}). Use `
    + `scale ${FONTS.arabicScale} on the Arabic entries, the value `
    + 'measured for this pair. Entries, with paths relative to the '
    + 'studio package:');
  const rows = FONTS.files.map((f) => `- id \`${f.id}\`, ${f.lang}, `
    + `weight ${f.weight}:\n  \`${f.file}\``);
  return `${head}\n\n${rows.join('\n')}`;
}

const INTRO = `# Studio catalogue

Generated from the components of \`packages/studio\` by \`npm run gen\`.
Do not edit by hand. Read when a piece is to be composed from the
product's own studio rather than animated from nothing.

## What the studio is

A video is described as data, a composition, and rendered to the same
frames every time. Each component is a pure function of its properties
and the frame number, and is tested by rendered frames. Pictures are
real or generated elsewhere; the studio letters, dresses and assembles
them.

## The composition

A JSON file with these parts:

- \`canvas\`: \`width\`, \`height\`, \`fps\`, \`frames\` (the length).
- \`safe\`: \`top\`, \`bottom\`, \`left\`, \`right\` in pixels, the
  destination's safe zone (platform-specs). Components keep text
  inside it.
- \`fonts\`: entries \`id\`, \`lang\` (\`en\` or \`ar\`), \`weight\`,
  \`file\`, and \`scale\`: the size multiplier of that script measured
  against its partner (1 when unmeasured).
- \`sources\`: \`id\`, \`kind\` (\`footage\`, \`photograph\`, \`image\`,
  \`sequence\`, \`sound\`), \`path\` (a sequence is numbered files, such
  as \`frames/%05d.png\`); footage and sequences may carry \`fps\` and
  \`alpha\` (keep transparency: a PNG sequence, or WebM or MOV with
  alpha, placed over or under type by the overlay component).
- \`render\` (optional): \`blurSamples\` (sub-frames averaged for motion
  blur, 1 is off), \`shutter\` (share of the frame interval, 0.05 to
  1) and \`scale\` (internal scale; 2 gave no visible gain on text).
- \`tracks\`: each \`id\` and \`clips\`; a clip is \`id\`,
  \`component\`, \`from\` and \`to\` (first and last frame, inclusive),
  optional \`layer\` (higher is in front; default is the track's
  position), optional \`preroll\` (frames of the clip's own timeline
  already played at its first frame: \`preroll\` 20 makes a clip that
  starts settled, so the first frame of the piece, its thumbnail, is
  composed), and \`props\`.
- \`cues\`: sound, each \`id\`, \`source\`, \`role\` (\`bed\` or
  \`effect\`), \`at\` (frame), \`to\` (bed end), \`gainDb\`,
  \`fadeInFrames\`, \`fadeOutFrames\`.

Every piece of text is \`{ "text": "...", "lang": "en" }\` or
\`"ar"\`; \`\\n\` breaks a line. Frame numbers inside a component's
own properties (\`delay\`, \`from\`, \`to\` of a caption word) count
from the first frame of its clip.

A composition is refused, with the clip, the property and what is
allowed, before anything renders. Render with \`pnpm --filter
@payroll/marketing-studio render composition.json out.mp4\`; sound is
mixed from the cues to -14 LUFS with a true peak under -1 dBTP.

## Where things sit, and when

- A component's \`y\` is a fraction of the safe zone's height (0 top, 1
  bottom). The picture's \`zone\` is a band of the whole frame's
  height. Text components do not know about each other: keep their
  \`y\` values apart, allowing a line's height as its size times 1.1
  (Arabic 1.3, and Arabic sizes are multiplied by the font scale).
- Frame numbers in properties count from the clip's first frame, plus
  its \`preroll\`. Type arrives from invisible at the start of its own
  timeline: give the first clip a \`preroll\` at least as long as its
  build if the first frame of the piece must already be composed.
- Text over a picture: every text clip carries \`scrim: auto\`, a soft
  plate sized to its block and darkened by what the picture under it
  measured (bright, textured pictures get more, dark ones none), to a
  \`contrast\` of 7. Put text clips on a higher layer than the picture
  they sit on. Turn it off only on a plain ground.
- Clearance: two text clips on screen together must have 48 px (2.5 per
  cent of the height) between their text, or the composition is
  refused with the pair named; move one with \`y\`.
- Changing text (a count, a caption word) changes on whole frames and
  is never blurred by averaging values; motion blur applies to
  position, scale and opacity only.
- Reading time: about 0.3 s plus 0.25 s a word in English and 0.3 s a
  word in Arabic, plus 0.5 s when both languages share a frame
  (end-cards.md has the arithmetic). Moving text must be at rest
  before that time starts.
- A photograph or footage wider than 9:16 is cropped; \`focusX\` and
  \`focusY\` of the picture choose which part stays.

## Fonts

${fontsText()}

## Easing names

\`linear\`, \`standard\`, \`decelerate\`, \`accelerate\`, \`emphasised\`,
\`emphasisedOut\`, \`expoOut\`, \`backOut\` (overshoot: playful only). The
curves are those of easing-and-springs.md.

## Rules the studio enforces, and rules it leaves to you

- Arabic is built by word or line, never by letter, and is never
  spaced; its direction is right to left and it enters from the
  right.
- A caption, counter or end card is refused when it cannot be at rest
  or read in the clip's length.
- The studio keeps text inside the safe zone and sizes it down to
  fit; it does not choose what to say, which sizes make a hierarchy
  (type-led-pieces.md), or whether the piece is good.
- Every character must have a glyph in the fonts of its language,
  or the composition is refused (no silent fallback font).
- A scene needs real or generated picture material; there is no
  component that draws a product or a scene.

`;

export interface Catalogue {
  files: Record<string, string>;
}

/** Every generated file of the catalogue, by file name. */
export function buildCatalogue(
  list: readonly ComponentDef[] = COMPONENT_LIST,
): Record<string, string> {
  const byFamily = new Map<string, ComponentDef[]>();
  for (const d of list) {
    const g = byFamily.get(d.meta.family) ?? [];
    g.push(d);
    byFamily.set(d.meta.family, g);
  }
  const files: Record<string, string> = {};
  const index: string[] = ['## Components', ''];
  for (const [family, defs] of byFamily) {
    index.push(`### ${FAMILY_TITLES[family] ?? family}`, '');
    familyDocs(family, defs).forEach((ids, n) => {
      const mine = defs.filter((d) => ids.includes(d.meta.id));
      files[familyFile(family, n)] = familyDoc(family, mine,
        n ? ` (part ${n + 1})` : '');
      for (const d of mine) {
        index.push(wrap(d.meta.purpose, '  ',
          `- [${d.meta.id}](${familyFile(family, n)}#${d.meta.id}):`));
      }
    });
    index.push('');
  }
  files['studio-catalogue.md'] = `${INTRO}${index.join('\n')}`
    .replace(/\n{3,}/g, '\n\n').trimEnd() + '\n';
  return files;
}

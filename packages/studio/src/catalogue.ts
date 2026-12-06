// The catalogue: pack knowledge generated from the components' own
// metadata, so the pack cannot drift from what the studio does.
import type { ComponentDef } from './component';
import type { PropSpec } from './props';
import { isOptional } from './props';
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

export const FAMILY_TITLES: Record<string, string> = {
  'type-in-motion': 'Type in motion',
  picture: 'Picture',
  brand: 'Brand',
};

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
  \`sound\`), \`path\`; footage may carry \`fps\`.
- \`tracks\`: each \`id\` and \`clips\`; a clip is \`id\`,
  \`component\`, \`from\` and \`to\` (first and last frame, inclusive),
  optional \`layer\` (higher is in front; default is the track's
  position), and \`props\`.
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

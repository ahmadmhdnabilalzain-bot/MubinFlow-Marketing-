// The catalogue: pack knowledge generated from the components' own
// metadata, so the pack cannot drift from what the studio does.
import type { ComponentDef } from './component';
import type { Family } from './family';
import type { PropSpec } from './props';
import { isOptional } from './props';
import { MARKETING_STUDIO_FONT_PAIR as FONTS } from './fonts';
import { FAMILIES } from './families';
import { REFUSED_COMPONENTS } from '../../../tools/lib/own-pieces.mjs';
import { DRAWN_SHAPES, DRAWN_SUBJECTS, OUTLINE_PROPS, OUTLINE_SHAPES }
  from './drawn';
import { skillIntro } from './catalogue-intro';
import { kindSection, type Entry } from './catalogue-kinds';
import { validateComposition, format } from './validate';

export const WIDTH = 78;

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
    case 'enum': return `one of ${(s.options ?? [])
      .filter((o) => !(s.name === 'subject'
        && DRAWN_SUBJECTS.includes(String(o)))
        && !(OUTLINE_SHAPES.includes(s.name) && o === 'path'))
      .join(' | ')}`;
    case 'ease': return 'an easing name, see the list above';
    case 'text': return 'text {text, lang}';
    case 'texts': return `list of text {text, lang}, ${
      s.max === undefined ? `${s.min ?? 1} or more`
        : `${s.min ?? 1} to ${s.max}`}`;
    case 'words': return 'list of {text, lang, from, to}';
    case 'color': return 'colour #rrggbb';
    case 'source': return 'source id';
    case 'bool': return 'true or false';
    default: return 'text';
  }
}

export function propLine(s: PropSpec): string {
  const dflt = s.def !== undefined ? `, default ${JSON.stringify(s.def)}`
    : isOptional(s) ? ', optional' : ', required';
  return wrap(`- \`${s.name}\` (${typeOf(s)}${dflt}): ${s.desc}`, '  ', '');
}

/** The example as a clip, written the way a composition holds it. */
export function exampleClip(def: ComponentDef): string {
  const ex = def.meta.example;
  const clip = { id: 'example', component: def.meta.id, from: ex.from,
    to: ex.to, props: ex.props };
  return JSON.stringify(clip, null, 2).split('\n').map(elide).join('\n');
}

/** A JSON string cannot wrap, so one too long for the 80 character
 * line (a whole word's path data) is shown by its length; the clip
 * itself is checked in full by checkExample. */
function elide(line: string): string {
  if (line.length <= 80) return line;
  const m = /^(\s*"[^"]+": )"(.*)"(,?)$/.exec(line);
  if (!m) return line;
  return `${m[1]}"<${m[2]?.length} characters of path data>"${m[3]}`;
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

/** An enum without the shapes this component may not draw. */
function offered(id: string, s: PropSpec): PropSpec {
  const shut = s.name === 'shape' ? DRAWN_SHAPES[id] : undefined;
  return shut && s.options ? { ...s, options: s.options.filter((o) =>
    !shut.includes(String(o))) } : s;
}

export function section(def: ComponentDef): string {
  checkExample(def);
  const m = def.meta;
  return [
    `## ${m.id}`, '',
    wrap(`Use for: ${m.purpose}`),
    wrap(`Never for: ${m.notFor}`),
    `Languages: ${m.languages.join(' and ')}.`, '',
    'Properties:', '', ...def.props.filter((s) =>
      !OUTLINE_PROPS[m.id]?.includes(s.name)
      && !(DRAWN_SHAPES[m.id] && s.name === 'points'))
      .map((s) => propLine(offered(m.id, s))), '',
    `Worked example (frames ${m.example.from} to ${m.example.to}):`, '',
    '```json', exampleClip(def), '```', '',
  ].join('\n');
}

export const FAMILY_TITLES: Record<string, string> = Object.fromEntries(
  FAMILIES.map((f) => [f.id, f.title]));

const MAX_LINES = 270;
export const SKILL_DIR = 'skills/studio-catalogue';

/** What a family adds to the catalogue, in the order it is written. */
function entries(f: Family): Entry[] {
  return [
    ...f.components.filter((def) => !REFUSED_COMPONENTS[def.meta.id])
      .map((def) => ({ id: def.meta.id, anchor: def.meta.id,
        purpose: def.meta.purpose, text: section(def) })),
    ...f.joins.map((d) => kindSection('join', d)),
    ...f.moves.map((d) => kindSection('camera move', d)),
    ...f.finishes.map((d) => kindSection('finish', d)),
  ];
}

/** Splits a family into files of about 300 lines at section edges. */
function parts(list: Entry[]): Entry[][] {
  const out: Entry[][] = [[]];
  let lines = 0;
  for (const e of list) {
    const n = e.text.split('\n').length;
    if (lines + n > MAX_LINES && lines > 0) {
      out.push([]);
      lines = 0;
    }
    (out[out.length - 1] as Entry[]).push(e);
    lines += n;
  }
  return out;
}

const fileName = (f: string, n: number): string => (n === 0
  ? `${f}.md` : `${f}-${n + 1}.md`);

function familyDoc(title: string, list: Entry[], part: string): string {
  return [
    `# Studio catalogue: ${title}${part}`, '',
    wrap('Generated from the families of packages/studio by `npm run '
      + 'gen`. Do not edit by hand. How to write a composition is in '
      + '[the catalogue](SKILL.md).'), '',
    ...list.map((e) => e.text),
  ].join('\n').replace(/\n{3,}/g, '\n\n').trimEnd() + '\n';
}

function fontsText(): string {
  const head = wrap(`Tested pair: ${FONTS.family} (${FONTS.licence}). Use `
    + `scale ${FONTS.arabicScale} on the Arabic entries, the value `
    + 'measured for this pair. Entries, with paths relative to the '
    + 'studio package:');
  const rows = FONTS.files.map((f) => `- id \`${f.id}\`, ${f.lang}, `
    + `weight ${f.weight}:\n  \`${f.file}\``);
  return `${head}\n\n${rows.join('\n')}`;
}


/** Every generated file of the skill, by file name inside its folder. */
export function buildCatalogue(
  families: readonly Family[] = FAMILIES,
): Record<string, string> {
  const files: Record<string, string> = {};
  const router: string[] = ['## Families', '',
    wrap('Components, joins (transitions between two clips), camera '
      + 'moves and finish steps, by family. Open the file of the family '
      + 'you need.'), ''];
  for (const f of families) {
    const list = entries(f);
    if (list.length === 0) continue;
    router.push(`### ${f.title}`, '');
    parts(list).forEach((part, n) => {
      files[fileName(f.id, n)] = familyDoc(f.title, part,
        n ? ` (part ${n + 1})` : '');
      for (const e of part) {
        router.push(wrap(e.purpose, '  ',
          `- [${e.id}](${fileName(f.id, n)}#${e.anchor}):`));
      }
    });
    router.push('');
  }
  files['SKILL.md'] = `${skillIntro(fontsText())}\n${router.join('\n')}`
    .replace(/\n{3,}/g, '\n\n').trimEnd() + '\n';
  return files;
}

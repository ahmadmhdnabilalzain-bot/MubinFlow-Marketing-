// Catalogue sections for the scene-level kinds: joins, camera moves
// and finish steps. Each prints its worked example as the entry a
// composition holds, and refuses to be written if that does not
// validate.
import type { PropSpec } from './props';
import type { JoinDef } from './join';
import type { MoveDef } from './camera';
import type { FinishDef } from './finish';
import {
  finishEntry, finishExample, joinEntry, joinExample, moveEntry,
  moveExample,
} from './examples';
import { propLine, wrap } from './catalogue';
import { validateComposition, format } from './validate';

export interface Entry {
  id: string;
  anchor: string;
  purpose: string;
  text: string;
}

type Kind = 'join' | 'camera move' | 'finish';
type Def = JoinDef | MoveDef | FinishDef;

const WHERE: Record<Kind, string> = {
  join: 'in the composition\'s "joins"',
  'camera move': 'in "camera.moves"',
  finish: 'in the composition\'s "finish"',
};

function example(kind: Kind, def: Def): { raw: unknown; entry: object } {
  if (kind === 'join') {
    return { raw: joinExample(def as JoinDef),
      entry: joinEntry(def as JoinDef) };
  }
  if (kind === 'camera move') {
    return { raw: moveExample(def as MoveDef),
      entry: moveEntry(def as MoveDef) };
  }
  return { raw: finishExample(def as FinishDef),
    entry: finishEntry(def as FinishDef) };
}

const anchorOf = (id: string, kind: Kind): string =>
  `${id}-${kind.replace(' ', '-')}`;

export function kindSection(kind: Kind, def: Def): Entry {
  const m = def.meta;
  const ex = example(kind, def);
  const v = validateComposition(ex.raw);
  if (!v.ok) {
    throw new Error(`example of ${kind} ${m.id} is refused: `
      + v.refusals.map(format).join('; '));
  }
  const props: readonly PropSpec[] = def.props;
  const text = [
    `## ${m.id} (${kind})`, '',
    wrap(`Use for: ${m.purpose}`),
    wrap(`Never for: ${m.notFor}`), '',
    'Properties:', '', ...props.map(propLine), '',
    wrap(`Worked entry, ${WHERE[kind]}${kind === 'join'
      ? ' (clips "clip-a" and "clip-b" are on the tracks)' : ''}:`), '',
    '```json', JSON.stringify(ex.entry, null, 2), '```', '',
  ].join('\n');
  return { id: m.id, anchor: anchorOf(m.id, kind), purpose: m.purpose,
    text };
}

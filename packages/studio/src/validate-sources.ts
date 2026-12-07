// Source ids named by a clip's props are checked when the composition
// is validated, not when it is rendered: single `source` props (an
// optional one left unset is skipped) and the comma-separated list in
// a `sources` string.
import type { ComponentDef } from './component';
import type { Composition } from './schema';

export interface SourceRefusal {
  prop: string;
  message: string;
}

const VISUAL = ['footage', 'photograph', 'image', 'sequence'];

const listOf = (v: unknown): string[] => (typeof v === 'string'
  ? v.split(',').map((x) => x.trim()).filter((x) => x.length > 0) : []);

export function checkSources(
  c: Composition, def: ComponentDef, props: Record<string, unknown>,
): SourceRefusal[] {
  const known = c.sources.map((x) => x.id).join(', ') || 'none';
  const bad = (id: string) => {
    const src = c.sources.find((x) => x.id === id);
    return !src || !VISUAL.includes(src.kind);
  };
  const out: SourceRefusal[] = [];
  for (const s of def.props) {
    const v = props[s.name];
    if (s.kind === 'source') {
      const optional = s.optional === true || s.def !== undefined;
      if (optional && (v === undefined || v === null)) continue;
      if (bad(String(v))) {
        out.push({ prop: s.name, message: `"${String(v)}" is not a `
          + 'photograph, image, footage or sequence source of this '
          + `composition; sources are: ${known}` });
      }
    } else if (s.name === 'sources' && s.kind === 'str') {
      const ids = listOf(v).filter(bad);
      if (ids.length) {
        out.push({ prop: s.name, message: `${ids.map((i) => `"${i}"`)
          .join(', ')} ${ids.length > 1 ? 'are' : 'is'} not a photograph,`
          + ' image, footage or sequence source of this composition; '
          + `sources are: ${known}` });
      }
    }
  }
  return out;
}

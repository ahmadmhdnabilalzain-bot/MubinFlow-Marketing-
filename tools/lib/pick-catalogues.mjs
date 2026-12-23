// The catalogues the maker's picker draws on (LIB-11): one place that
// names them. A kind joins by adding a line here; the picker
// (concept-pick.ts) is never edited. Reads names and summaries for a
// writer's prompt only, never copy for a client page (4me, 4tj).
import { DRAWN_VALUES } from './drawn-objects.mjs';

/** A world made of objects is never offered to a maker. */
const shutWorld = (e) => Object.hasOwn(DRAWN_VALUES['env-scene'].values,
  e.id.replace(/^world\./, ''));

const SOURCES = [{ kind: 'ui-elements',
  file: '../../packages/ui-library/src/elements/catalogue.ts' },
{ kind: 'scene', file: '../../packages/env-scenes/src/catalogue.ts',
  families: 'families', pick: 'pick', not: shutWorld },
{ kind: 'style', file: '../../packages/ui-library/src/style-catalogue.ts',
  families: 'marketingStyleFamilies', pick: 'marketingPickStyles',
  field: 'styleFamily' },
{ kind: 'look',
  file: '../../packages/shader-library/src/look-catalogue.ts',
  families: 'lookFamilies', pick: 'pickLooks', field: 'lookFamily' }];

/** Register every listed catalogue once; returns the picker module. */
export async function loadPicker() {
  const pick = await import(
    '../../packages/marketing/src/marketing/services/concept-pick.ts');
  for (const s of SOURCES) {
    if (pick.registeredKinds().includes(s.kind)) continue;
    const m = await import(s.file);
    pick.registerCatalogue({ kind: s.kind,
      families: m[s.families ?? 'elementFamilies'],
      pick: s.not ? (q) => m[s.pick](q).filter((e) => !s.not(e))
        : m[s.pick ?? 'pickElements'],
      ...(s.field ? { field: s.field } : {}) });
  }
  return pick;
}

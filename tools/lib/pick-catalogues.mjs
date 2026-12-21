// The catalogues the maker's picker draws on (LIB-11): one place that
// names them. A kind joins by adding a line here; the picker
// (concept-pick.ts) is never edited. Reads names and summaries for a
// writer's prompt only, never copy for a client page (4me, 4tj).
const SOURCES = [{ kind: 'ui-elements',
  file: '../../packages/ui-library/src/elements/catalogue.ts' },
{ kind: 'scene', file: '../../packages/env-scenes/src/catalogue.ts',
  families: 'families', pick: 'pick' }];

/** Register every listed catalogue once; returns the picker module. */
export async function loadPicker() {
  const pick = await import(
    '../../packages/marketing/src/marketing/services/concept-pick.ts');
  for (const s of SOURCES) {
    if (pick.registeredKinds().includes(s.kind)) continue;
    const m = await import(s.file);
    pick.registerCatalogue({ kind: s.kind,
      families: m[s.families ?? 'elementFamilies'],
      pick: m[s.pick ?? 'pickElements'] });
  }
  return pick;
}

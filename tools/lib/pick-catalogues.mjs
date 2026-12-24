// The catalogues the maker's picker draws on (LIB-11): one place that
// names them. A kind joins by adding a line here; the picker
// (concept-pick.ts) is never edited. Reads names and summaries for a
// writer's prompt only, never copy for a client page (4me, 4tj).
// env-scene worlds, lighting and finishes are not listed: they are scenes
// drawn in code, which no page places (5bc).
const SOURCES = [{ kind: 'ui-elements',
  file: '../../packages/ui-library/src/elements/catalogue.ts' },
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
      pick: m[s.pick ?? 'pickElements'],
      ...(s.field ? { field: s.field } : {}) });
  }
  return pick;
}

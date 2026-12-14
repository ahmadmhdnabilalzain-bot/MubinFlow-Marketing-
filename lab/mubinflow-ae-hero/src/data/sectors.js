// The family. ADDING A SECTOR IS ONE ENTRY HERE plus its words in
// copy.js. Everything else (3D object, camera stop, chapter, rail dot,
// poster, list row, form option) is built from these entries.
//
//   id      stable key, also the ?product= value
//   status  'live' or 'soon'
//   form    which procedural object stands for it in the 3D scene:
//           tiers | arcs | frame | columns | stage | dome
//   action  'demo' | 'start' | 'access'   (words come from copy.js)
//   url     where a live action goes; null means the access form

export const SECTORS = [
  { id: 'insurance', status: 'live', form: 'tiers', action: 'demo',
    url: null },
  { id: 'marketing', status: 'live', form: 'arcs', action: 'start',
    url: 'MARKETING_START_URL' },
  { id: 'projects', status: 'soon', form: 'frame', action: 'access',
    url: null },
  { id: 'legal', status: 'soon', form: 'columns', action: 'access',
    url: null },
  { id: 'events', status: 'soon', form: 'stage', action: 'access',
    url: null },
  { id: 'fnb', status: 'soon', form: 'dome', action: 'access',
    url: null },
];

export const FORMS = ['tiers', 'arcs', 'frame', 'columns', 'stage', 'dome'];

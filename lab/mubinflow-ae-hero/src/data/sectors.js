// The family. ADDING A SECTOR IS ONE ENTRY HERE plus its words in
// copy.js. Everything else (3D object, camera stop, chapter, rail dot,
// poster, list row, form option) is built from these entries.
//
//   id      stable key, also the ?product= value
//   status  'live' or 'soon'
//   form    which procedural object stands for it in the 3D scene:
//           shield | arcs | frame | columns | stage | dome |
//           building | factory
//   action  live only: 'demo' | 'start'; coming-soon systems have none
//   url     where a live action goes; null means the contact form

export const SECTORS = [
  { id: 'marketing', status: 'live', form: 'arcs', action: 'start',
    url: 'MARKETING_START_URL' },
  { id: 'insurance', status: 'live', form: 'shield', action: 'demo',
    url: null, shot: 'insurance-claims' },
  { id: 'projects', status: 'soon', form: 'frame', action: null,
    url: null },
  { id: 'legal', status: 'soon', form: 'columns', action: null,
    url: null },
  { id: 'fnb', status: 'soon', form: 'dome', action: null,
    url: null },
  { id: 'events', status: 'soon', form: 'stage', action: null,
    url: null },
  { id: 'facilities', status: 'soon', form: 'building', action: null,
    url: null },
  { id: 'factories', status: 'soon', form: 'factory', action: null,
    url: null },
];

export const FORMS = ['shield', 'tiers', 'arcs', 'frame', 'columns',
  'stage', 'dome', 'building', 'factory'];

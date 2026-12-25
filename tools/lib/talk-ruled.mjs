// Whether the manager above ruled on a talk. Its own file, with no
// import: the web build follows whatever its importers import.

export const wasRuled = (t) => (t?.turns ?? [])
  .some((x) => x.kind === 'ruling');

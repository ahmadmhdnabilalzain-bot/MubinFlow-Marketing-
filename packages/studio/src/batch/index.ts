// Template with data rows: one film template, many rows, one named mp4
// each. Not a family: a batch runs over any composition.
export { BatchError, fileNameOf, fillTemplate, placeholdersOf } from './fill';
export type { Row } from './fill';
export { buildManifest, writeManifest } from './manifest';
export type { Manifest, ManifestRow, RowStatus } from './manifest';
export { runBatch } from './run';
export type { BatchOptions, BatchResult, Render, Rendered } from './run';

// The motion core: curves, springs, stagger, settle, timeline, guard.
export * from './curves';
export * from './spring';
export { SPRING_TABLE, type SpringRow } from './spring-table';
export * from './stagger';
export * from './settle';
export * from './timeline';
export * from './level-guard';
export { LEVEL_RULES, type Rule } from './level-table';
export { seeded, shuffled } from './rng';
export { DOC } from './doc';

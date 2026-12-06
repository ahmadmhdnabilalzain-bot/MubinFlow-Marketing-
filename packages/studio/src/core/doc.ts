// What an agent needs to know about the motion core, as data. Every
// worked call is run by tests/core/doc.test.ts and must give `expected`.
import { DOC_CURVES } from './doc-curves';
import { DOC_RULES } from './doc-rules';
import { DOC_SETTLE, DOC_STAGGER } from './doc-motion';
import { DOC_SPRING } from './doc-spring';
import type { DocEntry } from './doc-type';

export type { DocEntry, DocParam } from './doc-type';

export const DOC: readonly DocEntry[] = [
  ...DOC_CURVES, ...DOC_SPRING, ...DOC_STAGGER, ...DOC_SETTLE, ...DOC_RULES,
];

// The cases of every family, joined: one per component and language,
// each in its own time window of one composition, so a single browser
// start proves them all. A family's cases live in its own folder.
// A refused component (drawn-refused.test.ts) has nothing to render.
import { drawnRefusal } from '../src/drawn';
import { CASE_LIST } from '../src/registry';

export type { Case } from '../src/family';
export const CASES = CASE_LIST.filter((c) =>
  !drawnRefusal(c.component, c.props));

export const WINDOW = 130;

// The cases of every family, joined: one per component and language,
// each in its own time window of one composition, so a single browser
// start proves them all. A family's cases live in its own folder.
import { CASE_LIST } from '../src/registry';

export type { Case } from '../src/family';
export const CASES = CASE_LIST;

export const WINDOW = 130;

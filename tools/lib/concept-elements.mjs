// The concept's element ask (LIB-11): which family and mood a concept
// names, checked against the registered catalogues, and the note that
// tells the writer the valid values. Needs tsx, like the other gates.
import { loadPicker } from './pick-catalogues.mjs';

const pick = await loadPicker();

/** Faults of the approved concepts' elementFamily and elementMood: a
 * missing or unknown value is refused in words. */
export const elementAskFaults = (approved) => approved.flatMap((c, i) =>
  pick.askProblems(c, `concept ${c.id ?? i + 1}`, true));

/** The note for the writer: the two fields and their valid values. */
export const elementNote = () => pick.askGuide();

// The concept's element ask (LIB-11): which families and mood a concept
// names, checked against the registered catalogues, and the note that
// tells the writer the valid values. Needs tsx, like the other gates.
import { loadPicker } from './pick-catalogues.mjs';

const pick = await loadPicker();
const ids = (order) => (Array.isArray(order?.blocks) ? order.blocks : [])
  .map((b) => (typeof b === 'string' ? b : b?.id));

/** The fields an order's concepts must name: the element family and mood
 * always; the style family where the order places a style system; the
 * look family where it places a shader (`order.blocks`, block ids). */
export const neededFields = (order) => ['elementFamily', 'elementMood',
  ...(ids(order).includes('style-system') ? ['styleFamily'] : []),
  ...(ids(order).some((b) => /^shader-|^scene-variables$/.test(b ?? ''))
    ? ['lookFamily'] : [])];

/** Faults of the approved concepts' families and mood: a missing or an
 * unknown value is refused in words. */
export const elementAskFaults = (approved, order) => approved.flatMap(
  (c, i) => pick.askProblems(c, `concept ${c.id ?? i + 1}`,
    neededFields(order)));

/** The note for the writer: the fields and their valid values. */
export const elementNote = () => pick.askGuide();

// The leaders' first-screen standard, as the council's opening block
// (LEDGER 4qn, 4qo): the bar the work is made to, given before any
// rule. Empty when the standard is not on file (the order still runs).
import { leadersStandard, renderStandard } from './leaders-standard.mjs';

export const LEADERS_CATEGORY = 'software-suite';

/** The standard as text with its heading, or ''. */
export function leadersContext(category = LEADERS_CATEGORY) {
  try {
    return `THE STANDARD: how the leaders' first screens read and look `
      + `(copy it in ambition and clarity, never in words)\n${
        renderStandard(leadersStandard(category))}\n\n`;
  } catch { return ''; }
}

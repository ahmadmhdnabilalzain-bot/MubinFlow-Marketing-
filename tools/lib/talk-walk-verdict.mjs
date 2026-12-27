// The release walk's verdict (LEDGER 5ef). A row naming a talk that is not
// held is allowed only where the matter truly ended by itself: the next
// run and the one after go on, every talk on file is confirmed and no row
// is left. Merely going on is no end.
import { yesFault } from './talk-unhad-verdict.mjs';

export const ended = (run) => run.again === '' && run.third === ''
  && !run.left?.length && !run.open?.length;

/** The channel of a case's own talk, where the row is no channel's name. */
const CASE = { 'ruled-approval-seats': 'approval-consult',
  'ruled-arabic-gate': 'arabic-pass', 'ruled-hand-over': 'hand-over',
  'ruled-talk-shelf': 'floor-judge', 'ruled-carried': 'app-look',
  'ruled-brief-arabic': 'arabic-pass', 'ruled-preview': 'picture-judge',
  'ruled-field-repair': 'site-return', 'ruled-ideas': 'stranger-buyer',
  'ruled-used': 'hand-over', 'ruled-app-judging': 'app-look',
  'ruled-copy-command': 'copy-review' };

/** Nothing is open also where the row's own talk was never filed. */
const unproved = (run) => (run.channels
  && !run.channels.includes(CASE[run.id] ?? run.id)
  ? 'no talk of its own matter on file: the run proved nothing' : '');

/** Why work that went on has not ended: a talk of it still open, or the
 * run after it stopping. A road that states its own end says it itself. */
const unended = (run) => {
  if (run.end || run.again !== '') return '';
  if (run.open?.length) return `went on with a talk open: ${run.open[0]}`;
  return run.third ? `the run after it stops: ${run.third}` : '';
};

export function walkFault(run, mode) {
  // a road that states its own end is held to the rows it names there
  return yesFault(ended(run) && !run.end ? { ...run, misnamed: [] }
    : run, mode)
    || unproved(run) || unended(run);
}

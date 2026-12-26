// The release walk's verdict (LEDGER 5ef). A row naming a talk that is not
// held is allowed only where the matter truly ended by itself: the next
// run and the one after go on, every talk on file is confirmed and no row
// is left. Merely going on is no end.
import { OWED_AFTER_RELEASE } from './talk-exceptions.mjs';
import { yesFault } from './talk-unhad-verdict.mjs';

export const ended = (run) => run.again === '' && run.third === ''
  && !run.left?.length && !run.open?.length;

/** The channel of a case's own talk, where the row is no channel's name. */
const CASE = { 'ruled-approval-seats': 'approval-consult',
  'ruled-arabic-gate': 'arabic-pass', 'ruled-hand-over': 'hand-over',
  'ruled-talk-shelf': 'floor-judge', 'ruled-carried': 'app-look',
  'ruled-brief-arabic': 'arabic-pass', 'ruled-preview': 'picture-judge',
  'ruled-field-repair': 'site-return', 'ruled-ideas': 'stranger-buyer',
  'ruled-used': 'hand-over' };

/** Nothing is open also where the row's own talk was never filed. */
const unproved = (run) => (run.channels
  && !run.channels.includes(CASE[run.id] ?? run.id)
  ? 'no talk of its own matter on file: the run proved nothing' : '');

/** The run with the calls its release ordered taken off, and the fault
 * where it did not make exactly those. */
function owing(run) {
  const owed = OWED_AFTER_RELEASE[run.id]?.calls;
  // a road that states its own end says its calls there
  if (owed === undefined || run.again !== '' || run.end) {
    return { run, fault: '' };
  }
  return { run: { ...run, remade: 0 }, fault: run.remade === owed ? ''
    : `the release owes ${owed} calls, ${run.remade} were made` };
}

export function walkFault(run, mode) {
  const { run: rest, fault } = owing(run);
  // a road that states its own end is held to the rows it names there
  return yesFault(ended(rest) && !rest.end ? { ...rest, misnamed: [] }
    : rest, mode)
    || fault || unproved(run);
}

// The release walk's verdict (LEDGER 5ef). A row naming a talk that is not
// held is allowed only where the matter truly ended by itself: the next
// run and the one after go on, every talk on file is confirmed and no row
// is left. Merely going on is no end.
import { yesFault } from './talk-unhad-verdict.mjs';

export const ended = (run) => run.again === '' && run.third === ''
  && !run.left?.length && !run.open?.length;

export const walkFault = (run, mode) => yesFault(ended(run)
  ? { ...run, misnamed: [] } : run, mode)
  // nothing open also where nothing was filed at all
  || (run.channels?.length === 0
    ? 'no talk on file: the run proved nothing' : '');

// What the planted runs of one row say where a side never confirms.
import { MADE_ON_LATE_YES } from './talk-exceptions.mjs';

/** Calls run 2 made that were bought before: a listed row's one ruled
 * first make is none. */
export const madeAgain = (run) => (run.id in MADE_ON_LATE_YES
  && run.ruledMade === 1 ? run.remade - 1 : run.remade);

/** Why the row fails; '' where its step held for the missing confirmation.
 * `both`: the same ruling confirmed by both; `one`: a side withholding;
 * `always`: a row listed as one that no ruling lets through. */
export function unhadFault(both, one, { never, once } = {}) {
  if (one.looped) return `never ends: stopped at ${one.calls} calls`;
  if (!one.refused) return `the side was never asked: ${one.error ?? ''}`;
  if (one.step === undefined) return 'the probe cannot say what the step did';
  if (one.step === '') return 'went on';
  return firstFault(both, one, never) || (once ? '' : rerunFault(one));
}

function firstFault(both, one, always) {
  if (always) {
    return both.step ? '' : 'listed as never going on, but it went on';
  }
  // held where both confirmed too: only its words can say it is for this
  return both.step === '' || /answered, not confirmed/.test(one.step) ? ''
    : `held, but not shown to be for this: ${one.step.slice(0, 120)}`;
}

/** The same command once more, nothing answered in between. */
function rerunFault(one) {
  if (one.again === undefined) return 'the probe cannot run it again';
  if (one.again === '') return 'went on when run again';
  return one.remade ? `made again when run again: ${one.remade} calls` : '';
}

/** The fault of a row whose missing yes then comes: the run had stopped
 * as it was asked (`stop`), or the held talk was released (`late`). ''
 * where the same command goes on and makes nothing. */
export function yesFault(run, mode) {
  if (run.looped) return `never ends: stopped at ${run.calls} calls`;
  if (!run.refused) return `the side was never asked: ${run.error ?? ''}`;
  if (run.step === '') return 'went on though the yes never came';
  if (run.again === undefined) return 'the probe cannot run it again';
  if (mode.startsWith('late') && !run.released) {
    return 'no held talk on file to release';
  }
  if (run.misnamed?.length) {
    return `a held row names no held talk: ${run.misnamed.join(', ')}`;
  }
  if (run.again !== '') return `still held: ${run.again.slice(0, 100)}`;
  if (run.told > 1) return `told ${run.told} times of one held matter`;
  if (run.left?.length) return `held row still open: ${run.left.join(', ')}`;
  const paid = madeAgain(run);
  return paid ? `made on the late yes: ${paid} calls` : '';
}

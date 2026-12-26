// What the planted runs of one row say where a side never confirms.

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

/** Exactly the makes the ruling owes in this mode, each in its words. */
function makeFault(run, mode, owes) {
  const due = owes?.[mode] ?? 0;
  if ((run.remade ?? 0) !== due) {
    return `made on the late yes: ${run.remade ?? 0} calls, ${due} owed`;
  }
  return due && !run.made.every((m) => m.includes(owes.words))
    ? 'the owed make does not carry the ruling' : '';
}

/** The fault of a row whose missing yes then comes: the run had stopped
 * as it was asked (`stop`), or the held talk was released (`late`). ''
 * where the same command goes on and makes nothing but what the ruling
 * `owes`. */
export function yesFault(run, mode, owes) {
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
  return makeFault(run, mode, owes);
}

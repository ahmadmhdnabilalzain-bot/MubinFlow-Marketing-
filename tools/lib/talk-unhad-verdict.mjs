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

/** A run where the yes comes on the second go: it must go on, unmade. */
export function lateFault(late) {
  if (late.looped) return `never ends: stopped at ${late.calls} calls`;
  if (!late.refused) return `the side was never asked: ${late.error ?? ''}`;
  if (late.step === '') return 'went on before the yes came';
  if (late.again === undefined) return 'the probe cannot run it again';
  if (!late.released) return 'not judged: no held talk on file to release';
  if (late.again !== '') return `still held: ${late.again.slice(0, 100)}`;
  return late.remade ? `made again: ${late.remade} calls` : '';
}

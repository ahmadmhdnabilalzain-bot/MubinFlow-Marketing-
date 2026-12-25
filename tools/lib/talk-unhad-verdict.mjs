// What the planted runs of one row say where a side never confirms.

/** Why the row fails; '' where its step held for the missing confirmation.
 * `both`: the same ruling confirmed by both; `one`: a side withholding. */
export function unhadFault(both, one) {
  if (one.looped) return `never ends: stopped at ${one.calls} calls`;
  if (!one.refused) return `the side was never asked: ${one.error ?? ''}`;
  if (one.step === undefined) return 'the probe cannot say what the step did';
  if (one.step === '') return 'went on';
  // held where both confirmed too: only its words can say it is for this
  return both.step === '' || /answered, not confirmed/.test(one.step) ? ''
    : `held, but not shown to be for this: ${one.step.slice(0, 120)}`;
}

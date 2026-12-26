// What the two planted runs of one row say of it.

/** `mark`: the ruling is turned against the work; `same`: and the maker
 * changes nothing. */
export function verdictOf(mark, same) {
  const looped = [mark, same].find((r) => r.looped);
  if (looped) return `FAIL never ends: stopped at ${looped.calls} calls`;
  if (!mark.ruled) {
    return `NO RULING (the probe cannot rule) ${mark.error ?? ''}`;
  }
  if (!mark.reached) {
    return mark.talk?.acted ? 'FAIL acted, maker never given the ruling'
      : `NOT PROVEN held, maker never given the ruling ${mark.error ?? ''}`;
  }
  if (!same.ruled) {
    return `NOT PROVEN the unchanged run gave no ruling ${same.error ?? ''}`;
  }
  return same.talk?.acted ? 'FAIL acted though the maker changed nothing'
    : 'PASS';
}

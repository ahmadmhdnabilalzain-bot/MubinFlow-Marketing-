// LEDGER 4yi: an internal size ceiling warns and logs; it never stops a
// unit, a run or a test.

/** Warns when `bytes` is over `max`; true when it warned. */
export function warnOver(what, bytes, max) {
  if (bytes <= max) return false;
  console.warn(`WARNING ${what} is ${bytes} bytes, over ${max} (4yi)`);
  return true;
}

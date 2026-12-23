// The only names the store takes, and the names recordings get. Used on
// both sides, so that no name can mean two files.
export const SITE = /^[a-z0-9][a-z0-9-]{0,60}$/;
export const NAME = /^[A-Za-z0-9][A-Za-z0-9._-]{0,150}$/;

export function checkNames(site, name) {
  if (!SITE.test(site) || !NAME.test(name)
    || /\.(sha256|part)(-|$)/.test(name)) {
    throw new Error(`a site id and a plain file name: ${site} ${name}`);
  }
}

/** `20261223-153000` (UTC) of a time in milliseconds. */
export const stamp = (ms) => new Date(ms).toISOString()
  .replace(/[-:]/g, '').replace('T', '-').slice(0, 15);

/** A machine's own numbering starts again on every machine, so a file
 * named that way is kept under the time it was made and its lane. */
export function storeName(base, lane, madeMs) {
  return /^rec-\d{3}-/.test(base)
    ? `${stamp(madeMs)}-${lane}-${base}` : base;
}

/** A name that carries its time already stays as it is. */
export function stamped(base, lane, madeMs) {
  return /(^|-)\d{8}-\d{6}-/.test(base)
    ? base : `${stamp(madeMs)}-${lane}-${base}`;
}

// What the build does for the assets a client lacks (LEDGER 4pj, 4pc):
// placeholder conversion copy for missing copy, brand pictures made
// with Nano Banana 3 only for missing photos, the logo service first
// for a missing logo; whatever is made in place of the client's own is
// marked as a placeholder for the client.
export const PICTURE_MODEL = 'nano-banana-3';

/** The plan for an order's `assetsMissing`; throws when the flag is
 * not recorded for each of copy, photos and logo. */
export function assetPlan(assetsMissing) {
  const kinds = ['copy', 'photos', 'logo'];
  if (!assetsMissing || kinds.some((k) => typeof assetsMissing[k]
    !== 'boolean')) {
    throw new Error('assetsMissing is not recorded for copy, photos and '
      + 'logo');
  }
  const plan = [];
  if (assetsMissing.copy) plan.push({ kind: 'copy',
    make: 'placeholder conversion copy', model: null, mark: true });
  if (assetsMissing.photos) plan.push({ kind: 'photos',
    make: 'brand pictures', model: PICTURE_MODEL, mark: true });
  if (assetsMissing.logo) plan.push({ kind: 'logo',
    make: 'the logo service first (brand source none)', model: null,
    mark: false });
  return plan;
}

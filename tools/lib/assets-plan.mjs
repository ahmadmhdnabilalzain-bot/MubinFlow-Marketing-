// What the build does for the assets a client lacks (LEDGER 4pj, 4zm):
// placeholder conversion copy for missing copy, brand pictures made
// only for missing photos, with the model the generation plan chose,
// the logo service first for a missing logo; whatever is made in place
// of the client's own is marked as a placeholder for the client.
import { PICTURE_MODELS } from './picture-models.mjs';

/** The plan for an order's `assetsMissing`; throws when the flag is
 * not recorded for each of copy, photos and logo. */
export function assetPlan(assetsMissing, pictureModel = null) {
  if (pictureModel !== null && !PICTURE_MODELS.includes(pictureModel)) {
    throw new Error(`${pictureModel} is not an allowed picture model: `
      + PICTURE_MODELS.join(', '));
  }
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
    make: 'brand pictures', model: pictureModel, mark: true });
  if (assetsMissing.logo) plan.push({ kind: 'logo',
    make: 'the logo service first (brand source none)', model: null,
    mark: false });
  return plan;
}

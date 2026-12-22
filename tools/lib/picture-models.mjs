// The picture models a refused picture is tried with, in turn. The one
// place this is chosen: the chooser that reads the work replaces it.
export const PICTURE_MODELS = ['nano_banana_3', 'flux_3_1',
  'muse_image_2'];
/** The one the picture makers render with unless another is named. */
export const FIRST_MODEL = PICTURE_MODELS[0];
/** The models to try after `used` was refused twice. */
export const otherModels = (used = FIRST_MODEL) =>
  PICTURE_MODELS.filter((m) => m !== used);

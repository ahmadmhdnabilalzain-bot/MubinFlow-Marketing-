// The picture maker of a journey: a labelled stand-in file (4sm). It is
// given to every social wiring, because without one the real maker is
// used, and that asks a real model to read each prompt for age first.
export const noPicture = async () => {
  const { standInPng } = await import(
    "../../tools/lib/social-pictures.mjs") as {
    standInPng: (size: number) => Buffer };
  return { bytes: standInPng(1080), standIn: true };
};

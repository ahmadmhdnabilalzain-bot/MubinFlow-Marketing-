// The picture maker of a journey: a file drawn by no model (4sm). It is
// given to every social wiring, because without one the real maker is
// used, and that asks a real model to read each prompt for age first.
// The file is filed as made: a stand-in is never shown to a client or
// posted, so a walk that reads what the client is told has to play the
// real maker here. The unit tests hold that a flagged one stays unsaid.
export const noPicture = async () => {
  const { standInPng } = await import(
    "../../tools/lib/social-pictures.mjs") as {
    standInPng: (size: number) => Buffer };
  return { bytes: standInPng(1080), standIn: false };
};

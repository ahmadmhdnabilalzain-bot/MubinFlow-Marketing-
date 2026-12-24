// What a made part costs, from the fal price table in code (media-gen
// fal-cost, 2K and 1K Nano Banana 3). The generation loop renders twice,
// a draft and a final, for a picture and for a film shot.
export const PRICE = { picture: 0.057 + 0.077 };
/** USD a second of film, draft and final, by model (fal table). */
export const SECOND = { muse_video_2_0: 2 * 0.08, happy_wan: 2 * 0.10 };
/** A clip sent with a shot is billed by its seconds too. */
export const shotUsd = (model, seconds, video) => seconds * SECOND[model]
  * (video ? 2 : 1);
/** USD of the paired test take, 4 s on both models. */
export const PAIR_TAKE_USD = 4 * (SECOND.muse_video_2_0 + SECOND.happy_wan);

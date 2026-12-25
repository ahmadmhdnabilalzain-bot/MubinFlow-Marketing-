// The one list of film sizes (rule 5ay, owner: "yea no 4k. 1080p and
// 720p"): films are made and delivered in 1080p and 720p only. Every
// door a film passes (maker request, costing, export, enlargement)
// reads this file. Stills are not films and are not held by it.
export const FILM_SIZES = Object.freeze({
  names: Object.freeze(['720p', '1080p']),
  maxShortSide: 1080,
  maxLongSide: 1920,
});

const WHY = 'films are made in 1080p or 720p only (short side 1080 at '
  + 'most, long side 1920 at most); nothing was spent';

/** Why a film of this pixel size is refused, or null. */
export function filmSizeProblem(width, height) {
  const ok = Math.min(width, height) <= FILM_SIZES.maxShortSide
    && Math.max(width, height) <= FILM_SIZES.maxLongSide;
  return ok ? null : `a ${width}x${height} film is not made: ${WHY}`;
}

/** Why a written film size is refused, or null: a tier (`4K`,
 * `480p`) must be in the list, pixels (`3840x2160`) within it. Other
 * words, such as a length, name no size. */
export function filmSizeNameProblem(written) {
  const text = String(written).toLowerCase();
  const px = /(\d{3,5})\s*[x\u00d7]\s*(\d{3,5})/.exec(text);
  if (px) return filmSizeProblem(Number(px[1]), Number(px[2]));
  const tier = /(?<![a-z0-9])\d+[kp](?![a-z0-9])/.exec(text)?.[0];
  return !tier || FILM_SIZES.names.includes(tier) ? null
    : `a ${written} film is not made: ${WHY}`;
}

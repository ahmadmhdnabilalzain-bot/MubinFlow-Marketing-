// The owner's rule: a film is never made from a prompt only. One list
// of what counts as something to start from, for the request builders
// and for the usage gateway.

/** The body fields that hand a film model something to start from. */
const STARTS = ['image_url', 'start_image_url', 'end_image_url',
  'reference_image_urls', 'reference_video_urls', 'video_url',
  'video_urls', 'image_urls'];

export const WORDS_ONLY = 'a film is never made from words alone: every '
  + 'shot starts from prepared stills or references, with a directed plan';

const given = (v) => Array.isArray(v) ? v.some(given)
  : typeof v === 'string' && v.length > 0;

/** Whether a film request body carries no picture and no film. */
export const fromWordsOnly = (body) => !STARTS.some((k) => given(body?.[k]));

const FILM_MAKE = /(text|image|reference)-to-video|continue-video/;

/** Why a metered request may not leave: a film asked from words alone,
 * on a host that makes films; null for every other call. */
export const wordsOnlyCall = (r) => r.method === 'POST'
  && ['fal', 'higgsfield'].includes(r.provider) && FILM_MAKE.test(r.path)
  && fromWordsOnly(r.json) ? WORDS_ONLY : null;

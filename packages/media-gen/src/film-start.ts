// The owner's rule: a film is never made from a prompt only. Every
// shot starts from prepared stills or references with a directed plan.

/** The body fields that hand a film model something to start from. */
const STARTS = ["image_url", "start_image_url", "end_image_url",
  "reference_image_urls", "reference_video_urls", "video_url",
  "video_urls", "image_urls"];

export const WORDS_ONLY = "a film is never made from words alone: every "
  + "shot starts from prepared stills or references, with a directed plan";

/** Whether a film request body carries no picture and no film. */
export const fromWordsOnly = (body: object): boolean => !STARTS.some(
  (k) => (body as Record<string, unknown>)[k]?.toString().length);

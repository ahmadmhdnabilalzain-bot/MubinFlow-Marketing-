// What a metered call is for, in the margin of an order (LEDGER 4lt):
// models, pictures, video, voice, hosting or other. Read from the
// provider and the model the gateway recorded; a call that fits no
// rule is "other", shown as such, never dropped.
const VIDEO = /video|muse|happy-wan/i;
const PICTURE = /image|banana|background|upscale/i;
/** fal models that only WATCH a film and write about it (LEDGER 4ud):
 * an explicit list, not a pattern, so a generation model with "video"
 * in its name keeps the video kind and the pre-make checklist. */
export const WATCHERS = new Set(['fal-ai/video-understanding',
  'openrouter/router/video']);

/** The kind of cost of one usage line. */
export function kindOf(line) {
  const model = String(line?.model ?? '');
  switch (line?.provider) {
    case 'elevenlabs': return 'voice';
    case 'runpod': return 'hosting';
    case 'anthropic': return 'models';
    case 'google':
      return VIDEO.test(model) ? 'video'
        : PICTURE.test(model) ? 'pictures' : 'models';
    case 'fal': case 'higgsfield':
      if (line.provider === 'fal' && WATCHERS.has(model)) return 'models';
      return VIDEO.test(model) ? 'video'
        : PICTURE.test(model) ? 'pictures' : 'other';
    default: return 'other';
  }
}

// Each sender run by hand only, and the command that must refuse without
// --pay (paid-by-hand.test.mjs runs each; paid-door-walk.test.mjs holds
// the list to the senders of that kind).
export const BY_HAND = {
  'social-briefing-ask.mjs': ['tools/social-briefing-run.mjs', '--only',
    's01'],
  'template-art.mjs': ['tools/template-art.mjs'],
};

// Each sender run by hand only, and the command that must refuse without
// --pay (paid-by-hand.test.mjs runs each; paid-door-walk.test.mjs holds
// the list to the senders of that kind).
export const BY_HAND = {
  'lib/door-ab-run.mjs': ['tools/door-ab.mjs', 'run'],
  'social-briefing-ask.mjs': ['tools/social-briefing-run.mjs', '--only',
    's01'],
  'app-art.mjs': ['tools/app-art.mjs'],
  'card-art.mjs': ['tools/card-art.mjs'],
  'effects-imagery.mjs': ['tools/effects-imagery.mjs'],
  'template-art.mjs': ['tools/template-art.mjs'],
};

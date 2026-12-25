// 5cu: the faces a test's stand-in client has chosen.
import { typefaceOf } from '../lib/site-typeface.mjs';

export const FACES = typefaceOf({ typeface: { kind: 'picked',
  latin: 'inter', arabic: 'ibm-plex-sans-arabic',
  reason: 'one pair for the test' } }, { arabic: true }).faces;

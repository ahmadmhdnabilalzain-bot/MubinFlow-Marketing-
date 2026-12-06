import {continueRender, delayRender} from 'remotion';
import sans700 from '../fonts/sans-700.woff2';
import sans400 from '../fonts/sans-400.woff2';
import ar700 from '../fonts/ar-700.woff2';
import ar400 from '../fonts/ar-400.woff2';
import arL700 from '../fonts/arl-700.woff2';
import arL400 from '../fonts/arl-400.woff2';
// Copies of the files in @fontsource/ibm-plex-sans and
// @fontsource/ibm-plex-sans-arabic 5.3.0 (SIL OFL 1.1; see fonts/).

export const LATIN = "'PlexSans', sans-serif";
export const ARABIC = "'PlexAr', 'PlexArLat', 'PlexSans', sans-serif";

const FACES: [string, string, string][] = [
  ['PlexSans', sans700, '700'], ['PlexSans', sans400, '400'],
  ['PlexAr', ar700, '700'], ['PlexAr', ar400, '400'],
  ['PlexArLat', arL700, '700'], ['PlexArLat', arL400, '400'],
];

export function loadFonts() {
  const handle = delayRender('fonts');
  Promise.all(FACES.map(async ([fam, url, weight]) => {
    const face = new FontFace(fam, `url(${url})`, {weight});
    document.fonts.add(await face.load());
  })).then(() => document.fonts.ready).then(() => continueRender(handle));
}

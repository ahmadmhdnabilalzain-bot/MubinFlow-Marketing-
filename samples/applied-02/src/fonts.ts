import { continueRender, delayRender, staticFile } from 'remotion';

const FILES: [string, string, number, string][] = [
  ['Plex', 'ibm-plex-sans-latin-400-normal.woff2', 400, ''],
  ['Plex', 'ibm-plex-sans-latin-700-normal.woff2', 700, ''],
  ['PlexAr', 'ibm-plex-sans-arabic-arabic-400-normal.woff2', 400, ''],
  ['PlexAr', 'ibm-plex-sans-arabic-arabic-700-normal.woff2', 700, ''],
  ['PlexArLat', 'ibm-plex-sans-arabic-latin-400-normal.woff2', 400, ''],
  ['PlexArLat', 'ibm-plex-sans-arabic-latin-700-normal.woff2', 700, ''],
];

export const LATIN = "Plex, 'PlexArLat'";
export const ARABIC = "PlexAr, 'PlexArLat', Plex";

let started = false;
export function loadFonts() {
  if (started) return;
  started = true;
  const h = delayRender('fonts');
  Promise.all(
    FILES.map(async ([fam, file, weight]) => {
      const face = new FontFace(fam, `url(${staticFile('fonts/' + file)})`, {
        weight: String(weight),
      });
      await face.load();
      document.fonts.add(face);
    }),
  )
    .then(() => continueRender(h))
    .catch((e) => {
      console.error(e);
      continueRender(h);
    });
}

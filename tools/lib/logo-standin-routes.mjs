// The stand-in designer of the dry logo order (no paid call): five
// routes, each with a written symbol idea (5be); the stand-in picture
// maker draws the picture it answers to (logo-symbol-sample.mjs).
import { standInIdea } from './logo-symbol-sample.mjs';
import { markColours } from './logo-pantone.mjs';

const IDEAS = ['saffron dawn over the dunes', 'coffee cup as a lighthouse',
  'woven palm leaf craft heritage', 'bold monogram for a busy corner',
  'quiet geometric tile garden'];
const HUES = ['#d62828', '#3a0ca3', '#2a9d8f', '#e9c46a', '#6a994e'];
// faces that take a drawn change and match the Arabic for the stand-in
// cafe (5bd, ban 142)
const FACES = ['inter', 'poppins', 'archivo', 'inter', 'poppins'];

/** A stand-in reference for each colour a drawn mark uses. */
export const standInSpec = (route) => Object.fromEntries(markColours(route)
  .map((h, i) => [h, { pantone: `PANTONE STAND-IN ${i + 1} C` }]));

export function standInRoutes(set = 1) {
  return { routes: IDEAS.map((idea, i) => {
    const primary = HUES[i];
    const r = { name: `Route ${i}`, idea, story: `${idea} told in a way ${i}`,
      symbol: standInIdea((set - 1) * 5 + i), font: FACES[i],
      layout: 'side',
      palette: { ground: '#ffffff', ink: '#111111', primary,
        secondary: '#888888', accent: '#cccccc' },
      headline: { en: `Head ${i}`, ar: `عنوان ${i}` } };
    return { ...r, spec: { [primary]: {
      pantone: `PANTONE STAND-IN ${i + 1} C` } } };
  }) };
}

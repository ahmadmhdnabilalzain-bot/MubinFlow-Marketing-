// What a real order with an approved design always holds: its headline on
// file. For the tests of the build step that are not about the words.
import fs from 'node:fs';
import path from 'node:path';

/** The preview document beside the order in `dir`, as its record. Its
 * headline is "build", which the scratch pages say. */
export function onFile(dir, concept = 'c-1') {
  const file = path.join(dir, 'concepts.json');
  fs.writeFileSync(file, JSON.stringify({ body: {
    previews: [{ concept, headline: 'build' }] } }));
  return { artifact: 'concept-preview', files: [file] };
}

/** The reader of the page's words, which has its own tests: all seen. */
export const shown = async () => [];

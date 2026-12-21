// The words the page runtime itself shows (the pause control), read from
// the client's gated line store at build time, so the page carries two
// short strings and not the store (W-WEB-FIX-SITE). A line whose group
// has not passed its gate is English in both languages.
import path from 'node:path';
import { schemaTools } from './web-mounts.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname),
  '..', '..');

/** { pause: { en, ar }, play: { en, ar } }. */
export async function pauseWords() {
  await schemaTools();
  const { clientLine } = await import(path.join(ROOT,
    'org/client-arabic/lines.ts'));
  return { pause: clientLine('ui-words.pause'),
    play: clientLine('ui-words.play') };
}

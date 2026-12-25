// Names of pack files that no longer exist, as `file: name` rows.
// A name is matched against every file name in the repository, so a
// mention of a repository document is not a miss.
import path from 'node:path';

// A path or file name in backticks, a link target or a `File:` line.
// Not pack files: third-party skills, brace patterns and documents a
// client or an installed tool holds.
const OUTSIDE = /^skills\/external\//;
const THEIRS = /^(-.*|DESIGN\.md|license\.md|prompt\.md|arabic-text\.md)$/;

const NAMED = /(?:`|\]\(|^File: *)([\w./-]+\.md)\b/gm;

export function missingMentions(files, texts) {
  const names = new Set(files.map((f) => path.basename(f)));
  const out = [];
  for (const [file, text] of texts) {
    if (file.endsWith('sources.md') || OUTSIDE.test(file)) continue;
    for (const [, ref] of text.matchAll(NAMED)) {
      const name = path.basename(ref);
      if (!names.has(name) && !THEIRS.test(name)) {
        out.push(`${file}: ${name}`);
      }
    }
  }
  return [...new Set(out)];
}

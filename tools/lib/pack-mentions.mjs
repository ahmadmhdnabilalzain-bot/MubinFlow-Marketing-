// Names of pack files that no longer exist, as `file: name` rows.
// A name is matched against every file name in the repository, so a
// mention of a repository document is not a miss.
import path from 'node:path';

// A path or file name in backticks, a link target or a `File:` line.
// Not pack files: third-party skills, brace patterns and documents a
// client or an installed tool holds.
const OUTSIDE = /^skills\/external\//;
const THEIRS = /^(-.*|DESIGN\.md|license\.md|prompt\.md|arabic-text\.md)$/;

const NAMED = /(`|\]\(|^File: *)([\w./-]+\.md)\b/gm;

// A link, or a path that starts with a dot, is read from the folder of
// the file that holds it; a bare name may sit anywhere.
function found(file, how, ref, paths, names) {
  if (THEIRS.test(path.basename(ref))) return true;
  if (how !== '](' && !ref.startsWith('.')) {
    return names.has(path.basename(ref));
  }
  return paths.has(path.posix.join(path.posix.dirname(file), ref));
}

export function missingMentions(files, texts) {
  const paths = new Set(files);
  const names = new Set(files.map((f) => path.basename(f)));
  const out = [];
  for (const [file, text] of texts) {
    if (file.endsWith('sources.md') || OUTSIDE.test(file)) continue;
    for (const [, how, ref] of text.matchAll(NAMED)) {
      if (!found(file, how, ref, paths, names)) out.push(`${file}: ${ref}`);
    }
  }
  return [...new Set(out)];
}

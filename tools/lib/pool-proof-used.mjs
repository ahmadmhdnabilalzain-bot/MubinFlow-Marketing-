// Was a given file used? Only one answer counts: six words in a row
// that are in that file alone, not in what the agent was told about the
// job, and seen in the work. A lower bound, never a guess.
const N = 6;

export const wordsOf = (text) => String(text).toLowerCase()
  .split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean);

function* shingles(text) {
  const w = wordsOf(text);
  for (let i = 0; i + N <= w.length; i += 1) {
    yield w.slice(i, i + N).join(" ");
  }
}

/** shingle -> the one file that holds it (null when two do). */
export function uniqueShingles(files) {
  const only = new Map();
  for (const [file, text] of files) {
    for (const s of shingles(text)) {
      const had = only.get(s);
      only.set(s, had === undefined || had === file ? file : null);
    }
  }
  return only;
}

export function usedFiles(reached, work, told, only) {
  const given = new Set(reached);
  const known = new Set(shingles(told));
  const used = new Map();
  for (const s of shingles(work)) {
    const file = only.get(s);
    if (file && given.has(file) && !known.has(s) && !used.has(file)) {
      used.set(file, s);
    }
  }
  return [...used].sort(([a], [b]) => a < b ? -1 : 1);
}

/** Files used, each judged against one job's own work and task. */
export function usedInJobs(jobs, only) {
  const used = new Map();
  for (const j of jobs.values()) {
    for (const [file, words] of usedFiles([...j.reached],
      j.work.join("\n"), j.told.join("\n"), only)) {
      if (!used.has(file)) used.set(file, words);
    }
  }
  return [...used].sort(([a], [b]) => a < b ? -1 : 1);
}

export function verdictOf({ reached, used }) {
  if (!reached) return "no real record";
  return used ? "proved" : "reached but not seen used";
}

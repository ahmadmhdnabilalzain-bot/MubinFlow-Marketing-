// A test reporter for legs that run one file at a time: names every test
// file that took more than ten minutes and fails the run, so it gets
// split. The runner's own summary of a file is read: a test's `file` is
// where `test()` was called, which for a walk is the kit many files share.
export const LONGEST_MS = 600_000;

/** `[file, ms]` of each test file whose run took more than `most`. */
export function tooLong(events, most = LONGEST_MS) {
  return events.filter(({ type, data }) => type === 'test:summary'
    && data.file && data.duration_ms > most)
    .map(({ data }) => [data.file, data.duration_ms]);
}

export default async function* longFiles(source) {
  const events = [];
  for await (const e of source) {
    if (e.type === 'test:summary') events.push(e);
  }
  for (const [file, ms] of tooLong(events)) {
    process.exitCode = 1;
    yield `too long: ${file} took ${Math.round(ms / 1000)} s; split it\n`;
  }
}

// A test reporter for legs that run one file at a time: names every file
// that took more than ten minutes and fails the run, so it gets split.
export const LONGEST_MS = 600_000;

/** `[file, ms]` of each file whose top tests add up to more than `most`. */
export function tooLong(events, most = LONGEST_MS) {
  const took = new Map();
  for (const { type, data } of events) {
    if (type !== 'test:complete' || data.nesting !== 0 || !data.file) {
      continue;
    }
    took.set(data.file, (took.get(data.file) ?? 0)
      + data.details.duration_ms);
  }
  return [...took].filter(([, ms]) => ms > most);
}

export default async function* longFiles(source) {
  const events = [];
  for await (const e of source) {
    if (e.type === 'test:complete') events.push(e);
  }
  for (const [file, ms] of tooLong(events)) {
    process.exitCode = 1;
    yield `too long: ${file} took ${Math.round(ms / 1000)} s; split it\n`;
  }
}

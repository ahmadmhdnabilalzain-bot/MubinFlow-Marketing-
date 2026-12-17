// The release gate of the six practical tests (LEDGER 4x): a media
// release stands only when each test has a dated run file that records
// a pass: `score:` 90 or more, `critical failures: none`, and a
// `reviewer:` who is not the `maker:` (the manifest's pass line). The
// scoring itself is the reviewer's (4le).
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export const PRACTICAL_DIR = 'lab/practical-tests';

/** The manifest of the six tests. */
export function loadManifest(dir = PRACTICAL_DIR) {
  return JSON.parse(readFileSync(join(dir, 'manifest.json'), 'utf8'));
}

function validDate(s) {
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(s);
}

const PASS_SCORE = 90;
const line = (text, key) => new RegExp(`^${key}: *(.+)$`, 'im')
  .exec(text)?.[1]?.trim();

/** What a run file lacks of a pass; [] when it records one. */
export function runFaults(text) {
  const out = [];
  const score = Number(line(text, 'score'));
  if (!(score >= PASS_SCORE)) out.push(`score under ${PASS_SCORE}`);
  if (line(text, 'critical failures')?.toLowerCase() !== 'none') {
    out.push('critical failures not none');
  }
  const [maker, reviewer] = [line(text, 'maker'), line(text, 'reviewer')];
  if (!maker || !reviewer) out.push('no maker or reviewer named');
  else if (maker.toLowerCase() === reviewer.toLowerCase()) {
    out.push('the maker is the reviewer');
  }
  return out;
}

/** Problems: one for each test without a dated run file that records a
 * pass. [] when all six have one. */
export function practicalTestProblems(dir = PRACTICAL_DIR) {
  const { tests } = loadManifest(dir);
  const runs = join(dir, 'runs');
  const files = existsSync(runs) ? readdirSync(runs) : [];
  return tests.flatMap((t) => {
    const re = new RegExp(`^${t.id}-(\\d{4}-\\d{2}-\\d{2})\\.md$`);
    const ok = files.some((f) => {
      const m = re.exec(f);
      return m && validDate(m[1]) &&
        runFaults(readFileSync(join(runs, f), 'utf8')).length === 0;
    });
    return ok ? [] : [`practical test ${t.id} (${t.name}): no dated ` +
      'run file recording a pass; the release is refused'];
  });
}

/** Throws when the release is not allowed. */
export function assertPracticalTests(dir = PRACTICAL_DIR) {
  const p = practicalTestProblems(dir);
  if (p.length) throw new Error(p.join('\n'));
}

// What a floor tool buys (parts, verdicts, answers, talks) is never kept
// inside the code folder: a redeploy replaces that folder and the next run
// buys it again. The one folder under it that may hold them is the jobs
// folder, which a server sets outside (MF_JOBS_ROOT).
import path from 'node:path';
import { repoRoot } from './repo-root.mjs';
import { jobDir } from './usage.mjs';
import { jobHome } from './job-home.mjs';

const jobsRoot = () => path.resolve(process.env.MF_JOBS_ROOT
  || path.join(repoRoot(), 'jobs'));

const inside = (dir, p) => {
  const r = path.relative(dir, p);
  return !r.startsWith('..') && !path.isAbsolute(r);
};

/** `file` as a full path; a throw where a redeploy would take it away. */
export function paidPlace(file) {
  const p = path.resolve(file);
  if (inside(path.resolve(repoRoot()), p) && !inside(jobsRoot(), p)) {
    throw new Error(`${p} is inside the code folder, which a redeploy `
      + 'replaces: what is bought there would be bought again. Name a '
      + 'place under MF_JOBS_ROOT');
  }
  return p;
}

/** Where a job's bought floor guideline parts lie. A paid run has no
 * other place, so its go-on finds them; a trial may name its own. */
export function floorPartsDir(job, trial) {
  const root = jobsRoot();
  return paidPlace(trial
    ?? path.join(jobHome(root, job), 'floor-parts'));
}

// The one folder of a job under a jobs root: a client's or our own, the
// one its usage is filed in.
import { jobDir } from './job-name.mjs';

/** The folder of `job` under `root`; a client job with none is refused,
 * never given a new one. */
export function jobHome(root, job) {
  const dir = jobDir(root, job);
  if (!dir) throw new Error(`${job}: no job folder under ${root}`);
  return dir;
}

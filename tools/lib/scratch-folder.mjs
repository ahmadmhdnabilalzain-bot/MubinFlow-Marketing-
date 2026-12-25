// A fresh job folder for a test that runs the generation loop bare: a
// talk is always filed, so a run with no folder calls nothing.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const scratchFolder = () => ({ dir: fs.mkdtempSync(
  path.join(os.tmpdir(), 'loop-job-')) });

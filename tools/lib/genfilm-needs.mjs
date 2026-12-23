// What the mouth-sync measure needs from the host (MediaPipe loads
// libEGL and libGLESv2). A host without them used to give a bare
// "not run"; this says which package is missing and how to install it.
import { execFileSync } from 'node:child_process';

const NEEDS = [{ so: 'libEGL.so.1', pkg: 'libegl1' },
  { so: 'libGLESv2.so.2', pkg: 'libgles2' }];

/** The library names the dynamic linker knows, or null if unknown. */
function linked(run) {
  try { return String(run('ldconfig', ['-p'])); } catch { return null; }
}

/** The apt packages the sync measure needs and the host lacks. */
export function missingMeasureLibs(run = execFileSync) {
  const known = linked(run);
  if (known === null) return [];
  return NEEDS.filter((n) => !known.includes(n.so)).map((n) => n.pkg);
}

/** A plain sentence naming what is missing, or null when all is there. */
export function measureLibsProblem(run = execFileSync) {
  const miss = missingMeasureLibs(run);
  if (!miss.length) return null;
  return `the mouth-sync measure cannot run: this host lacks ${miss
    .join(' and ')}; install them (apt-get install -y ${miss.join(' ')}) `
    + 'and measure again; until then the order records it as not run';
}

// LEDGER 4nd: until the build is finished, Claude seats run with no
// money cap and no cost ceiling, per call or per job; spend is still
// metered and reported. Google (Gemini) stays capped. The one switch is
// org/claude-uncapped.json (the packages read the same file).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const file = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '../../org/claude-uncapped.json');
export const CLAUDE_UNCAPPED_DURING_BUILD = JSON.parse(
  fs.readFileSync(file, 'utf8')).CLAUDE_UNCAPPED_DURING_BUILD === true;

/** Whether this provider's calls run with no money cap (4nd). */
export const isUncapped = (provider) => uncappedNow()
  && provider === 'anthropic';

/** The flag as the file says now (read each time, so a test can plant
 * another file with MF_CLAUDE_UNCAPPED_FILE; it is for tests only). */
export function uncappedNow(env = process.env) {
  const f = env.MF_CLAUDE_UNCAPPED_FILE || file;
  try {
    return JSON.parse(fs.readFileSync(f, 'utf8'))
      .CLAUDE_UNCAPPED_DURING_BUILD === true;
  } catch { return CLAUDE_UNCAPPED_DURING_BUILD; }
}

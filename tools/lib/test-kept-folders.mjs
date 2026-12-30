// The folders the server and the web app share, for a test run: absolute,
// as a real host names them.
import os from 'node:os';
import path from 'node:path';

export const keptFolders = () => ({
  MARKETING_ZIPS_DIR: process.env.MARKETING_ZIPS_DIR
    ?? path.join(os.tmpdir(), 'mf-test-zips'),
  MARKETING_BUILDS_DIR: process.env.MARKETING_BUILDS_DIR
    ?? path.join(os.tmpdir(), 'mf-test-builds'),
});

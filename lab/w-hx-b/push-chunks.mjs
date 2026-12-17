// Pushes shots.sha256 to the private references repository in chunks
// (one pack is too big for the proxy), through tools/lib/references.mjs.
//   node lab/w-hx-b/push-chunks.mjs [files-per-chunk]
import path from 'node:path';
import { readList, push, refsDir } from '../../tools/lib/references.mjs';

const list = 'lab/w-hx-b/shots.sha256';
const per = Number(process.argv[2] || 400);
const root = path.resolve(import.meta.dirname, '../..');
const names = readList(root, list).map((e) => e.path);
const trailer = process.env.CLAUDE_CODE_SESSION_ID
  ? `Claude-Session: https://claude.ai/code/session_${
    process.env.CLAUDE_CODE_SESSION_ID.replace(/^session_/, '')}` : '';
for (let i = 0; i < names.length; i += per) {
  const only = names.slice(i, i + per);
  for (let t = 0; ; t++) {
    try {
      const r = push(root, refsDir(), list, trailer, only);
      console.log(`chunk ${i}: ${r.sha || 'nothing new'}`);
      break;
    } catch (e) {
      console.log(`chunk ${i} try ${t}: ${String(e.message).slice(0, 200)}`);
      if (t >= 3) process.exit(1);
      await new Promise((ok) => setTimeout(ok, 5000 * (t + 1)));
    }
  }
}

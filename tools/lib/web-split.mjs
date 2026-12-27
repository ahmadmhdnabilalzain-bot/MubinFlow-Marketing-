// A page's runtime, written beside it. A heavy one (a live 3D scene and
// its engine) does not load with the page: the file the page names is a
// small entry that fetches it once the page has shown, so the first
// picture and the words are not held. Both are named by their hash in the
// page's policy, and the entry asks for the late file by that hash.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Over this the late load is worth a second request: it is when the step
// is taken, never a ceiling on any file.
const SPLIT_OVER = 200 * 1024;

export const sri = (buf) => `sha256-${crypto.createHash('sha256')
  .update(buf).digest('base64')}`;
export const lateName = (file) => file.replace(/\.js$/, '.late.js');

/** The builder's own record of the runtime bytes it wrote, kept outside
 * every build (nothing handed in with a folder adds to it) and beside the
 * jobs, so it lives as long as they do: a restart or a deploy keeps it. */
const REPO = fileURLToPath(new URL('../../', import.meta.url));
const list = () => (process.env.MF_JOBS_ROOT
  ? path.resolve(REPO, process.env.MF_JOBS_ROOT, '.engine')
  : path.join(REPO, '.cache', 'engine'));
const mark = (buf) => path.join(list(), crypto.createHash('sha256')
  .update(buf).digest('hex'));
export const builtByUs = (buf) => fs.existsSync(mark(buf));
function record(...written) {
  fs.mkdirSync(list(), { recursive: true });
  for (const code of written) fs.writeFileSync(mark(code), '');
}

const entry = (hash) => `(()=>{const at=document.currentScript.src
.replace(/\\.js$/,'.late.js');const go=()=>setTimeout(()=>{
const s=document.createElement('script');s.src=at;
s.integrity='${hash}';document.head.append(s)});
if(document.readyState==='complete')go();
else addEventListener('load',go,{once:true})})();
`;

/** Writes `code` as the runtime `file` in `dir`; { hashes }, the entry's
 * first. `split`: a heavy one may load after the page. */
export function splitRuntime(dir, file, code, split) {
  fs.mkdirSync(dir, { recursive: true });
  const late = path.join(dir, lateName(file));
  fs.rmSync(late, { force: true });
  if (!split || Buffer.byteLength(code) <= SPLIT_OVER) {
    fs.writeFileSync(path.join(dir, file), code);
    record(code);
    return { hashes: [sri(code)] };
  }
  fs.writeFileSync(late, code);
  const first = entry(sri(code));
  fs.writeFileSync(path.join(dir, file), first);
  record(first, code);
  return { hashes: [sri(first), sri(code)] };
}

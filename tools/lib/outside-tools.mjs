// Every outside program and Python package a live order needs, with a
// probe for each. A host that lacks one says so by name and the order
// waits; build-machine-ready --all prints the list.
import { spawn } from 'node:child_process';
import { languageToolAnswers } from './languagetool-server.mjs';

// beside the process, never in its way: a host keeps answering while a
// package that takes seconds to load is asked for
const ran = (cmd, args) => new Promise((done) => {
  const child = spawn(cmd, args, { stdio: 'ignore', timeout: 60_000 });
  child.on('error', () => done(false));
  child.on('exit', (code) => done(code === 0));
});
const py = (env, name, modules) => [env[name] ?? 'python3',
  ['-c', `import ${modules}`]];
const WEB = ['website'];
const AGENTS = [...WEB, 'social', 'logo', 'ads'];
const MEDIA = [...WEB, 'social', 'video'];

/** tool, what waits for it, the programs it covers. */
export const OUTSIDE_TOOLS = [
  { tool: 'claude', waits: AGENTS, programs: ['claude'],
    probe: () => ['claude', ['--version']] },
  { tool: 'node', waits: AGENTS, programs: ['node'],
    probe: () => ['node', ['--version']] },
  { tool: 'hunspell', waits: WEB, programs: ['hunspell'],
    probe: () => ['hunspell', ['--version']] },
  { tool: 'languagetool', waits: WEB },
  { tool: 'camel', waits: WEB, probe: (env) => py(env,
    'ARABIC_TOOLS_PYTHON', 'camel_tools') },
  { tool: 'ffmpeg', waits: MEDIA, programs: ['ffmpeg'],
    probe: () => ['ffmpeg', ['-version']] },
  { tool: 'ffprobe', waits: MEDIA, programs: ['ffprobe'],
    probe: () => ['ffprobe', ['-version']] },
  { tool: 'git', waits: [], programs: ['git'],
    probe: () => ['git', ['--version']] },
  { tool: 'ghostscript', waits: ['brand-kit'], programs: ['gs'],
    probe: () => ['gs', ['--version']] },
  // the finished card's QR is read from the page it draws
  { tool: 'poppler', waits: ['brand-kit'], programs: ['pdftoppm'],
    probe: () => ['pdftoppm', ['-v']] },
  { tool: 'blender', waits: ['video'], probe: (env) => py(env,
    'MARKETING_BPY_PYTHON', 'bpy') },
  { tool: 'reframe', waits: ['video'], probe: (env) => py(env,
    'REFRAME_PYTHON', 'cv2') },
  { tool: 'captions', waits: ['video'], probe: (env) => py(env,
    'CAPTIONS_PYTHON', 'whisperx') },
  { tool: 'video-tools', waits: ['video'], probe: (env) => py(env,
    'VIDEO_TOOLS_PYTHON', 'scenedetect, librosa') },
];

/** [{ tool }] for each absent; `service` limits it to what that waits
 * for. `io` is replaced in tests. */
export async function missingOutside({ env = process.env, service,
  io = { run: ran, answers: languageToolAnswers } } = {}) {
  const wanted = OUTSIDE_TOOLS.filter((t) => !service
    || t.waits.includes(service));
  const there = await Promise.all(wanted.map((t) => (t.probe
    ? io.run(...t.probe(env)) : io.answers())));
  return wanted.filter((_, i) => !there[i]).map(({ tool }) => ({ tool }));
}

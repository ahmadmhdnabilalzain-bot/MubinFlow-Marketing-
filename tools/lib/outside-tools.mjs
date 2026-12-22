// Every outside program and Python package a live order needs, with a
// probe for each. A host that lacks one says so by name and the order
// waits; build-machine-ready --all prints the list.
import { spawnSync } from 'node:child_process';
import { languageToolAnswers } from './languagetool-server.mjs';

const ran = (cmd, args) => spawnSync(cmd, args, { stdio: 'ignore',
  timeout: 60_000 }).status === 0;
const py = (env, name, modules) => [env[name] ?? 'python3',
  ['-c', `import ${modules}`]];
const WEB = ['website'];

/** tool, what waits for it, the programs it covers. */
export const OUTSIDE_TOOLS = [
  { tool: 'claude', waits: WEB, programs: ['claude'],
    probe: () => ['claude', ['--version']] },
  { tool: 'node', waits: WEB, programs: ['node'],
    probe: () => ['node', ['--version']] },
  { tool: 'hunspell', waits: WEB, programs: ['hunspell'],
    probe: () => ['hunspell', ['--version']] },
  { tool: 'languagetool', waits: WEB },
  { tool: 'camel', waits: WEB, probe: (env) => py(env,
    'ARABIC_TOOLS_PYTHON', 'camel_tools') },
  { tool: 'ffmpeg', waits: WEB, programs: ['ffmpeg'],
    probe: () => ['ffmpeg', ['-version']] },
  { tool: 'ffprobe', waits: WEB, programs: ['ffprobe'],
    probe: () => ['ffprobe', ['-version']] },
  { tool: 'git', waits: [], programs: ['git'],
    probe: () => ['git', ['--version']] },
  { tool: 'ghostscript', waits: ['brand-kit'], programs: ['gs'],
    probe: () => ['gs', ['--version']] },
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

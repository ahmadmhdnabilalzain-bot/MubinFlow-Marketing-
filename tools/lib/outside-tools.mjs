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
const AGENTS = [...WEB, 'social', 'logo', 'ads'];
const MEDIA = [...WEB, 'social', 'video'];

/** tool, the services that wait for it, the programs it covers. */
export const OUTSIDE_TOOLS = [
  { tool: 'claude', services: AGENTS, programs: ['claude'],
    probe: () => ['claude', ['--version']] },
  { tool: 'node', services: AGENTS, programs: ['node'],
    probe: () => ['node', ['--version']] },
  { tool: 'hunspell', services: WEB, programs: ['hunspell'],
    probe: () => ['hunspell', ['--version']] },
  { tool: 'languagetool', services: WEB },
  { tool: 'camel', services: WEB, probe: (env) => py(env,
    'ARABIC_TOOLS_PYTHON', 'camel_tools') },
  { tool: 'ffmpeg', services: MEDIA, programs: ['ffmpeg'],
    probe: () => ['ffmpeg', ['-version']] },
  { tool: 'ffprobe', services: MEDIA, programs: ['ffprobe'],
    probe: () => ['ffprobe', ['-version']] },
  { tool: 'git', services: [], programs: ['git'],
    probe: () => ['git', ['--version']] },
  { tool: 'ghostscript', services: ['brand-kit'], programs: ['gs'],
    probe: () => ['gs', ['--version']] },
  { tool: 'blender', services: ['video'], probe: (env) => py(env,
    'MARKETING_BPY_PYTHON', 'bpy') },
  { tool: 'reframe', services: ['video'], probe: (env) => py(env,
    'REFRAME_PYTHON', 'cv2') },
  { tool: 'captions', services: ['video'], probe: (env) => py(env,
    'CAPTIONS_PYTHON', 'whisperx') },
  { tool: 'video-tools', services: ['video'], probe: (env) => py(env,
    'VIDEO_TOOLS_PYTHON', 'scenedetect, librosa') },
];

/** [{ tool }] for each absent; `service` limits it to what that waits
 * for. `io` is replaced in tests. */
export async function missingOutside({ env = process.env, service,
  io = { run: ran, answers: languageToolAnswers } } = {}) {
  const wanted = OUTSIDE_TOOLS.filter((t) => !service
    || t.services.includes(service));
  const there = await Promise.all(wanted.map((t) => (t.probe
    ? io.run(...t.probe(env)) : io.answers())));
  return wanted.filter((_, i) => !there[i]).map(({ tool }) => ({ tool }));
}

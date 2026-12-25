// pnpm --filter @payroll/marketing-studio scene <folder> --mode
//   stills|draft|final --out <folder> [--times 0,1.5] [--fps 60]
//   [--samples 4|auto] [--workers 3]
import { parseArgs } from 'node:util';
import { registerKitSynth } from '../sound/synth';
import { renderScene } from './job';
import { isFinalFps } from './plan';
import type { SceneMode } from './types';

const MODES = ['stills', 'draft', 'final'];

async function main(): Promise<void> {
  // Events named in cues.json are made by the studio's sound kit.
  registerKitSynth();
  const { values, positionals } = parseArgs({ allowPositionals: true,
    options: { mode: { type: 'string' }, out: { type: 'string' },
      times: { type: 'string' }, fps: { type: 'string' },
      samples: { type: 'string' }, workers: { type: 'string' } } });
  const [folder] = positionals;
  if (!folder || !values.out || !MODES.includes(values.mode ?? '')) {
    console.error('usage: scene <folder> --mode stills|draft|final '
      + '--out <folder> [--times 0,1.5] [--fps 24|30|60] [--samples n|auto]');
    process.exit(2);
  }
  const fps = Number(values.fps);
  const numbers = [...(values.times?.split(',') ?? []), values.workers,
    values.samples === 'auto' ? undefined : values.samples];
  if (numbers.some((n) => n !== undefined && !(Number(n) >= 0))
    || (values.workers !== undefined && !(Number(values.workers) >= 1))) {
    console.error('--times, --samples and --workers take numbers; '
      + '--workers is 1 or more');
    process.exit(2);
  }
  const r = await renderScene({ folder, out: values.out,
    mode: values.mode as SceneMode,
    ...(values.times ? { times: values.times.split(',').map(Number) } : {}),
    ...(isFinalFps(fps) ? { fps } : {}),
    ...(values.samples ? { samples: values.samples === 'auto' ? 'auto'
      : Number(values.samples) } : {}),
    ...(values.workers ? { workers: Number(values.workers) } : {}) });
  console.log(JSON.stringify(r, null, 2));
  process.exit(r.ok ? 0 : 1);
}

main().catch((e: unknown) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});

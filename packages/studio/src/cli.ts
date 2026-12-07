// pnpm --filter @payroll/marketing-studio render <composition> <out.mp4>
//   [--draft [share]] [--no-measure] [--workers n]
import { optionsOf } from './cli-options';
import { renderFile } from './render';

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const [cmd, comp, out] = args;
  if (cmd !== 'render' || !comp || !out) {
    console.error('usage: render <composition.json> <out.mp4> '
      + '[--draft [share]] [--no-measure] [--workers n]');
    process.exit(2);
  }
  const r = await renderFile(comp, out, optionsOf(args.slice(3)));
  const l = r.loudness
    ? ` loudness ${r.loudness.integrated} LUFS, true peak `
      + `${r.loudness.truePeak} dBTP` : '';
  console.log(`rendered ${r.frames} frames to ${r.out} in `
    + `${r.seconds.toFixed(1)} s, ${r.bytes} bytes.${l}`);
}

main().catch((e: unknown) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});

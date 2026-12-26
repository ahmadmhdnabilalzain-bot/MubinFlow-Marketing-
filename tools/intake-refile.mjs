// File a signed intake again: our look and the door run afresh on every
// picture and each gets a new mark. Nothing else in the file changes.
//   node --import tsx tools/intake-refile.mjs <order.json>
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { signedIntake } from './lib/client-pictures.mjs';
import { realClock } from './lib/make-host.mjs';

const pkg = (p) => new URL(`../packages/${p}`, import.meta.url).href;

/** Marks the order's signed intake; `looker` looks at one picture. */
export async function refileIntake(file, { looker }) {
  const order = JSON.parse(fs.readFileSync(file, 'utf8'));
  const signed = signedIntake(order);
  if (!signed.uploads) throw new Error('no signed intake with uploads');
  const m = await import(pkg('marketing/src/marketing/index.ts'));
  const h = await import(pkg('host-file/src/index.ts'));
  const r = await h.openFileHost(`${path.resolve(file)}.store`,
    { clock: realClock(), allowInsideRepository: true });
  if (!r.ok) throw new Error(`product store: ${r.code}: ${r.message}`);
  try {
    const uploads = await m.marketingMarkUploads({ ports: r.host.ports,
      looker, bytes: async (client, ref) => fs.existsSync(ref)
        ? fs.readFileSync(ref)
        : (await r.host.ports.files.read(client, ref)).bytes },
    { client: order.client, uploads: signed.uploads,
      materials: signed.materials }, new Date().toISOString());
    fs.writeFileSync(path.resolve(order.intake.file),
      `${JSON.stringify({ ...signed, uploads }, null, 2)}\n`);
    return uploads;
  } finally { await r.host.close(); }
}

async function main(file) {
  if (!file) throw new Error('usage: intake-refile.mjs <order.json>');
  const { doorSession, newStats, runnerIntakeLooker, sdkSession } =
    await import(pkg('runner/src/index.ts'));
  const looker = runnerIntakeLooker({ root: process.cwd(),
    session: doorSession(sdkSession(), {}), limits: { maxTurns: 4,
      maxSeconds: 120, maxCostMicros: 150_000 } }, newStats());
  const uploads = await refileIntake(file, { looker });
  for (const u of uploads.filter((x) => x.use)) {
    console.log(`${u.use.allowed ? 'MAY BE USED' : 'HELD'} ${u.name}${
      u.use.why ? `: ${u.use.why}` : ''}`);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  await main(process.argv[2]);
}

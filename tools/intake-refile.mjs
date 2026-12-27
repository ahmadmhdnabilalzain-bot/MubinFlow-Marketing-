// File a signed intake again: our look and the door run afresh on every
// picture and each gets a new mark. Nothing else in the file changes.
// The uploads and what the client said are in the app's own store, so on
// the server name it:
//   node --import tsx tools/intake-refile.mjs <order.json> --config <file>
//   node --import tsx tools/intake-refile.mjs <order.json> --app <folder>
import 'tsx';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { writeAtomic } from './lib/atomic-write.mjs';
import { signedIntake } from './lib/client-pictures.mjs';
import { realClock } from './lib/make-host.mjs';

const pkg = (p) => new URL(`../packages/${p}`, import.meta.url).href;

/** The app's own store: the production host of a configuration file,
 * or the file host of a run folder. */
async function openStore(file, { app, config }) {
  if (config) {
    const p = await import(pkg('host-prod/src/index.ts'));
    const c = p.parseConfig(JSON.parse(fs.readFileSync(config, 'utf8')));
    if (!c.ok) throw new Error(`the host configuration: ${c.message}`);
    const r = await p.buildHost(c.config, { migrate: false });
    if (!r.ok) throw new Error(`${r.code}: ${r.message}`);
    return r.host;
  }
  const h = await import(pkg('host-file/src/index.ts'));
  const r = await h.openFileHost(app ? path.join(app, 'host')
    : `${path.resolve(file)}.store`,
  { clock: realClock(), allowInsideRepository: true });
  if (!r.ok) throw new Error(`store: ${r.code}: ${r.message}`);
  return r.host;
}

/** Marks the order's signed intake; `looker` looks at one picture. */
export async function refileIntake(file, { looker, app, config }) {
  const order = JSON.parse(fs.readFileSync(file, 'utf8'));
  const signed = signedIntake(order);
  if (!signed.uploads) throw new Error('no signed intake with uploads');
  if (!signed.service) throw new Error('the signed intake names no service');
  const m = await import(pkg('marketing/src/marketing/index.ts'));
  const host = await openStore(file, { app, config });
  try {
    const uploads = await m.marketingMarkUploads({ ports: host.ports,
      looker, bytes: async (client, ref) => {
        if (fs.existsSync(ref)) return fs.readFileSync(ref);
        const r = await host.ports.files.read(client, ref);
        return r.ok ? r.bytes : undefined;
      } },
    { client: order.client, uploads: signed.uploads,
      order: signed.order ?? order.orderId ?? order.client,
      service: signed.service, materials: signed.materials },
    new Date().toISOString(), signed.uploads);
    writeAtomic(path.resolve(order.intake.file),
      `${JSON.stringify({ ...signed, uploads }, null, 2)}\n`);
    return uploads;
  } finally { await host.close(); }
}

async function main(file, flag, value) {
  const where = flag === '--app' ? { app: value }
    : flag === '--config' ? { config: value } : undefined;
  if (!file || !value || !where) {
    throw new Error('usage: intake-refile.mjs <order.json> '
      + '(--config <file> | --app <folder>)');
  }
  const { doorSession, newStats, runnerIntakeLooker, sdkSession } =
    await import(pkg('runner/src/index.ts'));
  const looker = runnerIntakeLooker({ root: process.cwd(),
    session: doorSession(sdkSession(), {}), limits: { maxTurns: 4,
      maxSeconds: 120, maxCostMicros: 150_000 } }, newStats());
  const uploads = await refileIntake(file, { looker, ...where });
  for (const u of uploads.filter((x) => x.use)) {
    console.log(`${u.use.allowed ? 'MAY BE USED' : 'HELD'} ${u.name}${
      u.use.why ? `: ${u.use.why}` : ''}`);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  await main(...process.argv.slice(2));
}

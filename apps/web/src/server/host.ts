// The host, chosen by configuration and opened once for the process.
import type { HostKit } from "./kit";
import { readConfig, type AppConfig } from "./config";
import { loadServer } from "./load";

type Slot = { kit?: Promise<HostKit>; config?: AppConfig };
const slot = globalThis as unknown as { __mubin?: Slot };
const state = (slot.__mubin ??= {});

export class ConfigError extends Error {}

/** The configuration, or the plain reason it cannot be read. */
export function config(): AppConfig {
  if (state.config) return state.config;
  const c = readConfig();
  if (!c.ok) throw new ConfigError(c.message);
  return (state.config = c.config);
}

/** The payment call-back, applied by the sign-up service once the kit
 * exists (the queue's unit of that kind calls it). */
async function callback(body: string, signature: string) {
  const { signupWorld } = await import("./signup");
  const r = await (await signupWorld()).callback(body, signature);
  return { ok: r.ok };
}

async function open(): Promise<HostKit> {
  const c = config();
  // One adapter for each kind of host; the rest of the application
  // sees only the kit. The adapters and the product's packages are
  // TypeScript source that reads its own fixtures by file address, so
  // they are loaded by Node as they are (the scripts set `--import
  // tsx`) and never bundled: the address is opaque to the bundler.
  const k = c.host.kind === "prod"
    ? await (await loadServer<{ openProdKit(f: string, o: object):
    Promise<HostKit | { error: string }> }>("host-prod.ts"))
      .openProdKit(c.host.file, {})
    : await (await loadServer<{ openFileKit(f: string):
    Promise<HostKit | { error: string }> }>("host-file.ts"))
      .openFileKit(c.host.folder);
  if ("error" in k) throw new ConfigError(k.error);
  // the payment call-back is applied by the sign-up service
  k.prod?.useCallback(callback);
  return k;
}

/** The host's kit. */
export function kit(): Promise<HostKit> {
  return (state.kit ??= open().catch((e) => {
    delete state.kit;
    throw e;
  }));
}

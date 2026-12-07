// The host, chosen by configuration and opened once for the process.
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { HostKit } from "./kit";
import { readConfig, type AppConfig } from "./config";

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

async function open(): Promise<HostKit> {
  const c = config();
  // One adapter for each kind of host; the rest of the application
  // sees only the kit. The adapter and the product's packages are
  // TypeScript source that reads its own fixtures by file address, so
  // they are loaded by Node as they are (the scripts set `--import
  // tsx`) and never bundled: the address below is opaque to the bundler.
  const file = path.join(process.cwd(), "src", "server", "host-file.ts");
  const mod = await import(/* webpackIgnore: true */
    /* turbopackIgnore: true */ pathToFileURL(file).href) as {
    openFileKit(folder: string): Promise<HostKit | { error: string }> };
  const k = await mod.openFileKit(c.host.folder);
  if ("error" in k) throw new ConfigError(k.error);
  return k;
}

/** The host's kit. */
export function kit(): Promise<HostKit> {
  return (state.kit ??= open().catch((e) => {
    delete state.kit;
    throw e;
  }));
}

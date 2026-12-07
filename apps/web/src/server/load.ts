// Loads a file of this folder by its address, as Node loads it (the
// scripts set `--import tsx`), never bundled: the files that read the
// workspace packages' own fixtures are TypeScript source, and the
// address below is opaque to the bundler.
import path from "node:path";
import { pathToFileURL } from "node:url";

export async function loadServer<T>(name: string): Promise<T> {
  const file = path.join(process.cwd(), "src", "server", name);
  return await import(/* webpackIgnore: true */
    /* turbopackIgnore: true */ pathToFileURL(file).href) as T;
}

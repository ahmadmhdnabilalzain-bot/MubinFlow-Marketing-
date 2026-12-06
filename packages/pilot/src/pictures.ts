// The pictures of a look at the client's site reach the model as
// pictures, as the frames of a render do: the tool host names them by
// file reference, and here each is written once into the run folder and
// listed as an image, which the runner shows to the model.
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type {
  MarketingFiles, MarketingToolHost, MarketingToolRun,
} from "@payroll/marketing/marketing";

type Hostable = { forRun(run: MarketingToolRun): MarketingToolHost };

const TYPES: Record<string, string> = { png: "image/png",
  jpg: "image/jpeg", webp: "image/webp" };

async function pictures(files: MarketingFiles, folder: string,
  client: string, output: unknown) {
  const refs = (output as { pictures?: { ref?: unknown }[] } | null)
    ?.pictures ?? [];
  const dir = join(folder, "site-pictures");
  await mkdir(dir, { recursive: true });
  const out: { path: string; mediaType: string }[] = [];
  for (const p of refs) {
    const ref = String(p.ref ?? "");
    const type = TYPES[ref.split(".").pop() ?? ""];
    const got = type ? await files.read(client, ref) : null;
    if (!got || !got.ok) continue;
    const path = join(dir, ref.split("/").pop() as string);
    await writeFile(path, got.bytes);
    out.push({ path, mediaType: type! });
  }
  return out;
}

/** The tool host, with the pictures of `site_look` listed as images. */
export function withPictures(tools: Hostable, files: MarketingFiles,
  folder: string): Hostable {
  return { forRun: (run) => {
    const inner = tools.forRun(run);
    return { call: async (name, input) => {
      const r = await inner.call(name, input);
      if (name !== "site_look" || !r.ok) return r;
      const images = await pictures(files, folder, run.client, r.output);
      return { ...r, output: { ...(r.output as object), images } };
    } };
  } };
}

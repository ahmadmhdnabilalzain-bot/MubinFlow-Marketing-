// The shape of a client's stored file, measured before an ad is made of
// it (Snapchat takes only a tall one). Undefined when it cannot be read.
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { measureFile } from "@payroll/marketing-delivery-profiles";
import type { ProdHost } from "./build";

export type Shape = { width: number; height: number; bytes: number };

export const fileShape = (h: ProdHost) => async (client: string,
  ref: string): Promise<Shape | undefined> => {
  const got = await h.ports.files.read(client, ref);
  if (!got.ok) return undefined;
  const dir = await mkdtemp(path.join(tmpdir(), "ad-shape-"));
  try {
    const file = path.join(dir, `file${path.extname(ref)}`);
    await writeFile(file, got.bytes);
    const m = await measureFile(file);
    return m.width && m.height ? { width: m.width, height: m.height,
      bytes: m.bytes } : undefined;
  } catch { return undefined; } finally {
    await rm(dir, { recursive: true, force: true });
  }
};

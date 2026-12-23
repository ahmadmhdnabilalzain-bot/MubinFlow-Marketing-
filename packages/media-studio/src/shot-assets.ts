// The files a shot names (a supplied model, a font, a texture, the
// picture on a flat panel) put where the 3D engine reads them: from the
// studio's own assets or from the order's files, which carry a record.
import fs from "node:fs";
import path from "node:path";
import { MarketingFileRef } from "@payroll/contract";
import type { ShotInput } from "@payroll/marketing-studio-three-d";
import { studioRoot } from "./studio-root";
import type { StudioMediaOptions } from "./types";

type Named = { model?: { file?: string; image?: string;
  font?: { file?: string } }; material?: { texture?: string } };

const namesIn = (shot: ShotInput) => [...new Set((
  (shot as unknown as { objects?: Named[] }).objects ?? []).flatMap((o) =>
  [o.model?.file, o.model?.image, o.model?.font?.file,
    o.material?.texture]).filter((n): n is string => !!n))];

/** The folder the studio holds its own assets in, or the caller's. */
export function ownAssets(o: StudioMediaOptions): string | undefined {
  if (o.shotAssets) return o.shotAssets;
  const own = path.join(studioRoot(), "three-d", "assets");
  return fs.existsSync(own) ? own : undefined;
}

/** A folder holding every file the shot names that could be found; a
 * name found nowhere is left for the engine to refuse by name. */
export async function shotAssets(o: StudioMediaOptions, client: string,
  shot: ShotInput, work: string): Promise<string | undefined> {
  const base = ownAssets(o);
  const names = namesIn(shot).filter((n) =>
    MarketingFileRef.safeParse(n).success);
  if (!names.length) return base;
  const dir = path.join(work, "shot-assets");
  for (const name of names) {
    const at = path.join(dir, name);
    fs.mkdirSync(path.dirname(at), { recursive: true });
    const own = base ? path.join(base, name) : null;
    if (own && fs.existsSync(own)) fs.copyFileSync(own, at);
    else await o.files?.readToFile(client, name, at);
  }
  return dir;
}

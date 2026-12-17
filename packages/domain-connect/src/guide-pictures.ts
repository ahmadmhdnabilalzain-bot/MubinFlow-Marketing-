// The pictures of the guides (LEDGER 4ne): only masked screens, each
// checked against the manifest the mask tool wrote. A file that is not
// in the manifest, or whose bytes differ, is refused, so an unmasked
// screen cannot reach a guide.
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import type { PlainScreens } from "./guide-plain-check";
import type { PictureLoader } from "./guide-render";

export const MASKED_DIR = new URL("../screens/masked/", import.meta.url);
type Entry = { spec: string; files: Record<string, string> };
export type MaskManifest = Record<string, Entry>;

export const maskedName = (screen: string, mark?: string) =>
  mark ? `${screen}--${mark}.png` : `${screen}.png`;

export const maskedManifest = (dir: URL = MASKED_DIR): MaskManifest =>
  JSON.parse(readFileSync(new URL("manifest.json", dir), "utf8"));

/** The loader of the masked pictures in `dir`; throws on a picture the
 * manifest does not vouch for. */
export function maskedPictures(dir: URL = MASKED_DIR): PictureLoader {
  const man = maskedManifest(dir);
  return (screen, mark) => {
    const name = maskedName(screen, mark);
    const file = new URL(name, dir);
    if (!existsSync(file)) return undefined;
    const want = man[screen]?.files[name];
    const bytes = readFileSync(file);
    const got = createHash("sha256").update(bytes).digest("hex")
      .slice(0, 24);
    if (want !== got) throw new Error(`${name} is not a masked screen of `
      + "the manifest (LEDGER 4ne)");
    return `data:image/png;base64,${bytes.toString("base64")}`;
  };
}

/** What the plain check needs to know of the pictures on disk. */
export function plainScreensOnDisk(dir: URL = MASKED_DIR): PlainScreens {
  const man = maskedManifest(dir);
  const spec = JSON.parse(readFileSync(new URL("../masks.json", dir),
    "utf8")) as { textOnly: string[] };
  return { screens: Object.keys(man), textOnly: spec.textOnly,
    has: (screen, mark) => man[screen]?.files[maskedName(screen, mark)]
      !== undefined };
}

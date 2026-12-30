// Real ad files for a test order's client: made with ffmpeg, kept in
// the host's files and recorded by the service the upload route uses.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { marketingIntakeAdMedia } from
  "../../marketing/src/marketing/services/intake-ad-media";
import type { ProdHost } from "../src/build";

let made: { png: Uint8Array; mp4: Uint8Array } | undefined;
export const adFileBytes = () => made ??= (() => {
  const dir = mkdtempSync(path.join(tmpdir(), "ad-kit-"));
  const make = (name: string, ...args: string[]) => {
    const out = path.join(dir, name);
    execFileSync("ffmpeg", ["-v", "error", "-f", "lavfi", "-i",
      "color=c=red:s=1080x1920:d=6", ...args, out]);
    return new Uint8Array(readFileSync(out));
  };
  return { png: make("a.png", "-frames:v", "1"),
    mp4: make("a.mp4", "-pix_fmt", "yuv420p") };
})();

/** The website the ads send people to, kept in the client's intake. */
export async function giveWebsite(h: Pick<ProdHost, "ports" | "time">,
  client: string) {
  const held = await h.ports.store.get(client, "intake", client);
  const base = held.ok ? held.record : { client, files: [],
    socialLinks: [], notesData: "", submittedAt: h.time.iso() };
  const next = { ...base, website: "https://bakery.example" };
  const kept = held.ok
    ? await h.ports.store.replace(client, "intake", next, held.version)
    : await h.ports.store.create(client, "intake", next);
  if (!kept.ok) throw new Error(kept.message);
}

/** A tall film and a tall picture: every platform finds one it takes,
 * and the client has a website. */
export async function giveAdFiles(h: Pick<ProdHost, "ports" | "time">,
  client: string) {
  for (const [extension, bytes] of [["mp4", adFileBytes().mp4],
    ["png", adFileBytes().png]] as const) {
    const put = await h.ports.files.put(client, { purpose: "media",
      extension, bytes });
    if (!put.ok) throw new Error(put.message);
    const kept = await marketingIntakeAdMedia(h.ports, client, put.ref);
    if (!kept.ok) throw new Error(kept.message);
  }
  await giveWebsite(h, client);
}

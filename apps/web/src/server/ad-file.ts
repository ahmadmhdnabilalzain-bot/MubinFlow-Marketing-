// A file the client added for their paid ads: refused when no ad takes
// its type, else recorded in their intake and judged for each platform
// they ticked.
import {
  ADS_MEDIA, ADS_MEDIA_TYPES, adsFileUnfit, type AdsFile,
}
  from "@payroll/contract";
import { marketingIntakeAdMedia } from "@payroll/marketing/marketing";
import type { HostKit } from "./kit";
import { loadServer } from "./load";

type Kept = { ok: true; unfit: string[] } | { ok: false; why: string };

const SHAPE = "../../../../packages/host-prod/src/ads-shape.ts";

const NOT_TAKEN = "An ad takes a JPEG or PNG picture, or an MP4 or MOV "
  + "film. Choose another file.";

const NOT_A_FILM = "Add the film itself, as an MP4 or MOV file.";

export async function keepAdFile(k: HostKit, client: string, ref: string,
  platforms: readonly string[], use: "ad-media" | "ad-logo" | "ad-film"
  = "ad-media"): Promise<Kept> {
  const logo = use === "ad-logo", linked = use === "ad-film";
  const type = ref.split(".").pop()!.toLowerCase();
  const { adsFileOf } = await loadServer(SHAPE) as {
    adsFileOf(files: HostKit["ports"]["files"], client: string,
      ref: string): Promise<AdsFile | undefined> };
  const file = ADS_MEDIA_TYPES.includes(type)
    ? await adsFileOf(k.ports.files, client, ref) : undefined;
  if (!file || (linked && !["mp4", "mov"].includes(type))) {
    await k.ports.files.remove(client, ref);
    return { ok: false, why: linked ? NOT_A_FILM : NOT_TAKEN };
  }
  const kept = await marketingIntakeAdMedia(k.ports, client, ref,
    logo ? "logo" : linked ? "ad-film" : "ad-media");
  if (!kept.ok) return { ok: false, why: "The file could not be recorded. "
    + "Add it again." };
  // a logo is judged by the platforms that take one, a film or picture
  // by the others
  // the film behind a link runs from the client's own channel: no
  // platform takes this file, so none judges it
  const judged = linked ? []
    : platforms.filter((p) => !!ADS_MEDIA[p]?.logo === logo);
  return { ok: true, unfit: judged
    .map((p) => adsFileUnfit(p, logo ? { ...file, logo } : file))
    .filter((x): x is string => !!x) };
}

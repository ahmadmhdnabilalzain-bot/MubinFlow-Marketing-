// What an ad is made with that is the client's own: the business name,
// the website they gave and the pictures and films they added for ads.
import { adsFileKind, adsFileUnfit, ADS_MEDIA, type AdsFile }
  from "@payroll/contract";
import { adsFileOf } from "./ads-shape";
import type { ProdHost } from "./build";

export function clientAssets(h: ProdHost) {
  const intake = async (client: string) => {
    const r = await h.ports.store.get(client, "intake", client);
    return r.ok ? r.record : undefined;
  };
  /** The client's ad files, newest first, each as measured. */
  const files = async (client: string) => {
    const out: (AdsFile & { ref: string })[] = [];
    const mine = (await intake(client))?.files ?? [];
    for (const f of [...mine].reverse()) {
      if (f.purpose !== "ad-media" && f.purpose !== "logo") continue;
      const got = await adsFileOf(h.ports.files, client, f.ref);
      if (got) out.push({ ...got, ref: f.ref,
        ...(f.purpose === "logo" ? { logo: true } : {}) });
    }
    return out;
  };
  return {
    files,
    /** The bytes of one of the client's files. */
    async bytes(client: string, ref: string) {
      const got = await h.ports.files.read(client, ref);
      if (!got.ok) throw new Error(`file ${ref}: ${got.message}`);
      return got.bytes;
    },
    async business(client: string) {
      const p = await h.ports.store.get(client, "profile", client);
      const site = (await intake(client))?.website;
      return { name: p.ok ? p.record.names.en : client,
        ...(site ? { site } : {}) };
    },
    /** The newest ad file the platform takes. */
    /** The newest file added as the film behind the client's link. */
    async film(client: string) {
      return [...(await intake(client))?.files ?? []].reverse()
        .find((f) => f.purpose === "ad-film")?.ref;
    },
    async media(client: string, platform: string) {
      if (!ADS_MEDIA[platform]) return undefined;
      const f = (await files(client))
        .find((x) => !adsFileUnfit(platform, x));
      return f ? { kind: adsFileKind(f.type), file: f.ref } : undefined;
    },
  };
}

// What an ad is made with that is the client's own: the business name,
// the website they gave and one picture or film they handed over.
import type { ProdHost } from "./build";

const IMAGE = /\.(jpe?g|png)$/i, VIDEO = /\.(mp4|mov)$/i;

export function clientAssets(h: ProdHost) {
  const intake = async (client: string) => {
    const r = await h.ports.store.get(client, "intake", client);
    return r.ok ? r.record : undefined;
  };
  return {
    async business(client: string) {
      const p = await h.ports.store.get(client, "profile", client);
      const site = (await intake(client))?.website;
      return { name: p.ok ? p.record.names.en : client,
        ...(site ? { site } : {}) };
    },
    /** The newest file of the kind the platform takes. */
    async media(client: string, platform: string) {
      // media only: a licence scan or a document is never an ad
      const files = [...((await intake(client))?.files ?? [])].reverse()
        .filter((f) => f.ref.split("/")[1] === "media");
      const of = (re: RegExp) => files.find((f) => re.test(f.ref))?.ref;
      const film = of(VIDEO), image = of(IMAGE);
      if (platform === "tiktok") {
        return film ? { kind: "video" as const, file: film } : undefined;
      }
      if (!["meta", "snapchat", "linkedin", "reddit"].includes(platform)) {
        return;
      }
      if (image) return { kind: "image" as const, file: image };
      // a Reddit film needs a thumbnail, which we do not hold
      return platform !== "reddit" && film
        ? { kind: "video" as const, file: film } : undefined;
    },
  };
}

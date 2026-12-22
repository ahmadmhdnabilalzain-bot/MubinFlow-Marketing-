// The files of a Pages direct upload: the host is asked which it lacks,
// those are sent under the short-lived upload token, and the deployment
// names every file by its key. The files that rule the site (headers,
// the worker, its routes) go with the deployment itself.
// [unverified] Not read against a real account.
import { createHash } from "node:crypto";
import type { SiteFile } from "../adapter";
import { arr, callJson, obj } from "../api";
import type { Http } from "../http";

const BASE = "https://api.cloudflare.com/client/v4/pages/assets";
export const RULES = ["_headers", "_redirects", "_worker.js",
  "_routes.json"];
const TYPES: Record<string, string> = { html: "text/html", css: "text/css",
  js: "text/javascript", json: "application/json", txt: "text/plain",
  xml: "application/xml", svg: "image/svg+xml", png: "image/png",
  jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp",
  avif: "image/avif", ico: "image/x-icon", woff2: "font/woff2",
  webmanifest: "application/manifest+json", mp4: "video/mp4",
  webm: "video/webm" };

const ext = (p: string) => p.slice(p.lastIndexOf(".") + 1).toLowerCase();
export const assetKey = (f: SiteFile) => createHash("sha256")
  .update(f.bytes).update(ext(f.path)).digest("hex").slice(0, 32);

export async function uploadAssets(http: Http, jwt: string,
  files: SiteFile[]): Promise<FormData> {
  const assets = files.filter((f) => !RULES.includes(f.path));
  const post = async (path: string, body: unknown) => {
    const r = await callJson(http, { method: "POST", url: `${BASE}/${path}`,
      headers: { authorization: `Bearer ${jwt}`,
        "content-type": "application/json" }, body: JSON.stringify(body) });
    return obj(r)["result"];
  };
  const hashes = assets.map(assetKey);
  const lacking = new Set(arr(await post("check-missing", { hashes })));
  const send = assets.filter((f) => lacking.has(assetKey(f)));
  for (let i = 0; i < send.length; i += 40) {
    await post("upload", send.slice(i, i + 40).map((f) => ({
      key: assetKey(f), base64: true,
      value: Buffer.from(f.bytes).toString("base64"),
      metadata: { contentType: TYPES[ext(f.path)]
        ?? "application/octet-stream" } })));
  }
  await post("upsert-hashes", { hashes });
  const form = new FormData();
  form.set("manifest", JSON.stringify(Object.fromEntries(
    assets.map((f) => [`/${f.path}`, assetKey(f)]))));
  for (const f of files.filter((x) => RULES.includes(x.path))) {
    form.set(f.path, new Blob([f.bytes as BlobPart]), f.path);
  }
  return form;
}

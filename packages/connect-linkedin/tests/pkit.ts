// Shared by the publishing tests: a scripted LinkedIn that takes
// uploads and posts, counting what it was given.
import {
  at, dec, empty, healthy, json, link, rig, files, pass, mkPost, CLIENT,
} from "./kit";
import type { Handler } from "./kit";
import type { HttpRequest } from "../src";

export { link, mkPost, CLIENT };
export const UP = "https://www.linkedin.com/dms-uploads/";

export function liWrite(o: { fail?: (u: URL) => boolean } = {}) {
  const seen = { posts: [] as any[], puts: [] as HttpRequest[],
    inits: [] as any[], finals: [] as any[], other: [] as HttpRequest[],
    deletes: [] as string[] };
  let n = 0;
  const handlers: Handler[] = [...healthy(),
    at("POST", "posts", (_u, r) => {
      seen.posts.push(JSON.parse(dec(r.body)));
      return empty(201, { "x-restli-id": `urn:li:share:${70 + seen.posts
        .length}` });
    }),
    at("POST", /^(images|documents)$/, (u, r) => {
      const kind = u.pathname.endsWith("images") ? "image" : "document";
      seen.inits.push(JSON.parse(dec(r.body)));
      n += 1;
      return json(200, { value: { uploadUrl: `${UP}${kind}${n}/0?x=1`,
        [kind]: `urn:li:${kind}:C${n}` } });
    }),
    at("POST", "videos", (u, r) => {
      const b = JSON.parse(dec(r.body));
      if (u.searchParams.get("action") === "finalizeUpload") {
        seen.finals.push(b);
        return empty(200);
      }
      seen.inits.push(b);
      const size = b.initializeUploadRequest.fileSizeBytes as number;
      const count = Math.ceil(size / 4_194_304);
      return json(200, { value: { video: "urn:li:video:V1",
        uploadToken: "tok", uploadInstructions: Array.from({
          length: count }, (_x, i) => ({ firstByte: i * 4_194_304,
          lastByte: Math.min(size, (i + 1) * 4_194_304) - 1, uploadUrl:
          `${UP}video/${i}?sau=a` })), thumbnailUploadUrl: `${UP}thumb/0`,
        captionsUploadUrl: `${UP}caps/0` } });
    }),
    at("DELETE", /^posts\/.+$/, (u) => {
      seen.deletes.push(decodeURIComponent(u.pathname));
      return empty(204);
    }),
    (r, u) => {
      if (!u.href.startsWith(UP)) return undefined;
      if (o.fail?.(u)) return json(500, { message: "down", status: 500 });
      seen.other.push(r);
      if (r.method === "PUT") seen.puts.push(r);
      return empty(r.method === "PUT" ? 200 : 201,
        { etag: `etag-${u.pathname.split("/").pop()}` });
    }];
  return { seen, handlers };
}

/** A linked rig that takes writes. */
export async function ready(refs: string[] = [], o: {
  fail?: (u: URL) => boolean; check?: boolean | string[];
  bytes?: Uint8Array } = {}) {
  const w = liWrite(o);
  const check = o.check === false ? undefined
    : Array.isArray(o.check) ? async () => ({ ok: false as const,
      differences: o.check as string[] }) : pass;
  const checked: string[] = [];
  const r = rig(w.handlers, () => ({ files: files(o.bytes, ...refs),
    ...(check ? { check: async (i: any) => { checked.push(i.file);
      return check(); } } : {}) }));
  const linked = await link(r);
  if (!linked.ok) throw new Error(JSON.stringify(linked));
  const publish = (post: object, key = "key-0001-aaaa") =>
    r.connector.publish(r.host.capabilities.worker, CLIENT,
      { idempotencyKey: key, post } as never) as Promise<any>;
  return { r, w, publish, checked };
}

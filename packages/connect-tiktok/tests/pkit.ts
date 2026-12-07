// Shared by the publishing tests: a scripted TikTok that takes posts,
// files of made-up bytes, and posts built by hand.
import { randomUUID } from "node:crypto";
import { at, BYTES, CLIENT, fail, files, json, ok, passing, rig,
  signedIn, tokens, user, type Handler } from "./kit";
import type { HttpRequest } from "../src";

export const mkPost = (kind: string, media: string[],
  words: string | undefined, other: Record<string, string | number
  | boolean> = {}, privacy?: "public") => ({
  id: "5b0b5c58-0a1d-4c1e-8f3a-111111111111", client: CLIENT,
  platform: "tiktok", kind, builtFrom: [{ artifact: "client-brief",
    version: 1 }], media, ...(words ? { words } : {}),
  dueAt: "2026-12-07T09:00:00.000Z", state: "ready",
  platformFields: { ...(privacy ? { privacy } : {}),
    other: { allowComment: true, allowDuet: false, allowStitch: false,
      musicUsageConfirmed: true, privacyLevel: "SELF_ONLY", ...other } } });

export type Seen = { inits: { path: string; body: any }[];
  puts: HttpRequest[]; statuses: number; creators: number };

/** A TikTok that takes posts. `statuses` is the list of statuses the
 * status call gives, one for each look, the last repeated. */
export function server(o: { statuses?: string[]; options?: string[];
  creator?: object; initFail?: Response | null } = {}) {
  const seen: Seen = { inits: [], puts: [], statuses: 0, creators: 0 };
  const upload = "https://open-upload.tiktokapis.com/video/?upload_id=9&"
    + "upload_token=UT-" + randomUUID();
  const init = (path: string) => at("POST", path, (_r, _u, body) => {
    seen.inits.push({ path, body });
    return ok({ publish_id: `v_pub_${seen.inits.length}`,
      ...(path.includes("video") && body.source_info?.source
        === "FILE_UPLOAD" ? { upload_url: upload } : {}) });
  });
  const state = { list: o.statuses ?? ["PUBLISH_COMPLETE"] };
  const handlers: Handler[] = [
    at("POST", "/v2/post/publish/creator_info/query/", () => {
      seen.creators += 1;
      return ok({ creator_nickname: "Demo Bakery", privacy_level_options:
        o.options ?? ["PUBLIC_TO_EVERYONE", "SELF_ONLY"],
      comment_disabled: false, duet_disabled: false,
      stitch_disabled: false, max_video_post_duration_sec: 300,
      ...o.creator });
    }),
    init("/v2/post/publish/video/init/"),
    init("/v2/post/publish/inbox/video/init/"),
    init("/v2/post/publish/content/init/"),
    at("PUT", "/video/", (r) => {
      seen.puts.push(r);
      const range = r.headers["content-range"]!;
      const m = /bytes (\d+)-(\d+)\/(\d+)/.exec(range)!;
      return { status: Number(m[2]) + 1 === Number(m[3]) ? 201 : 206,
        headers: {}, body: new Uint8Array() };
    }),
    at("POST", "/v2/post/publish/status/fetch/", () => {
      const s = state.list[Math.min(seen.statuses++,
        state.list.length - 1)]!;
      return json(200, `{"data":{"status":"${s}",`
        + (s === "PUBLISH_COMPLETE" ? `"publicaly_available_post_id":`
          + `[7312345678901234567],` : "")
        + (s === "FAILED" ? `"fail_reason":"file_format_check_failed",`
          : "") + `"uploaded_bytes":1},"error":{"code":"ok",`
        + `"message":"","log_id":"L"}}`);
    })];
  return { seen, handlers, upload, state };
}

export async function ready(srv: ReturnType<typeof server>, o: {
  refs?: Record<string, Uint8Array>; check?: any; bare?: boolean } = {}) {
  const t = tokens();
  const m = new Map(Object.entries(o.refs ?? { "film.mp4": BYTES,
    "a.jpg": BYTES, "b.webp": BYTES, "c.jpeg": BYTES }));
  const r = await rig([t.h, user(), ...srv.handlers], { extra: () =>
    o.bare ? {} : { files: files(m), check: o.check ?? passing } });
  await signedIn(r);
  srv.seen.inits.length = 0;
  return { r, t, w: r.host.capabilities.worker };
}
export { BYTES, CLIENT, fail };

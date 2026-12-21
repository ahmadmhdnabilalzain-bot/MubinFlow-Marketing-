// 4wj: a film of 600 MiB is sent to TikTok chunk by chunk from disk:
// the checker is given a path, one chunk is held at a time, and the
// process's memory grows by far less than the film.
import { copyFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";
import {
  FILM, growth, sparseFilm,
} from "../../marketing/tests/marketing/film-kit";
import {
  at, ok, rig, scripted, signedIn, tokens, user, type Handler,
} from "./kit";
import type { Http } from "../src";
import { CLIENT, mkPost } from "./pkit";

describe("a film of 600 MiB", () => {
  it("goes up in chunks from disk with a checker that takes a path",
    async () => {
      const film = await sparseFilm();
      const sent: { range: string; n: number }[] = [];
      const upload = "https://open-upload.tiktokapis.com/video/?upload_id=9"
        + "&upload_token=UT-test";
      let source: any;
      const handlers: Handler[] = [
        at("POST", "/v2/post/publish/creator_info/query/", () => ok({
          creator_nickname: "Demo Bakery", privacy_level_options:
            ["SELF_ONLY"], comment_disabled: false, duet_disabled: false,
          stitch_disabled: false, max_video_post_duration_sec: 300 })),
        at("POST", "/v2/post/publish/video/init/", (_r, _u, body) => {
          source = body.source_info;
          return ok({ publish_id: "v_pub_1", upload_url: upload });
        }),
        at("POST", "/v2/post/publish/status/fetch/", () => ok({
          status: "PUBLISH_COMPLETE",
          publicaly_available_post_id: [7312345678901234567] }))];
      let checked: any;
      const t = tokens();
      // The chunks go to our own count (the shared fake would decode
      // each one as text); every other call goes to the scripted one.
      const rest = scripted(t.h, user(), ...handlers);
      const http: Http = async (q) => {
        if (q.method !== "PUT" || !q.url.includes("/video/")) {
          return rest.http(q);
        }
        const range = q.headers["content-range"]!;
        sent.push({ range, n: q.body!.length });
        const m = /bytes (\d+)-(\d+)\/(\d+)/.exec(range)!;
        return { status: Number(m[2]) + 1 === Number(m[3]) ? 201 : 206,
          headers: {}, body: new Uint8Array() };
      };
      const r = await rig([], { extra: () => ({ http, chunkBytes: 8_000_000,
        files: { read: async () => { throw new Error("read whole"); },
          readToFile: async (_c: string, _ref: string, to: string) => {
            await copyFile(film.path, to);
            return { ok: true as const, size: film.size };
          },
          publicAddress: async () => ({ ok: false as const,
            code: "not-public" as const, message: "no" }) } as never,
        check: async (i: any) => { checked = i; return { ok: true }; } }) });
      await signedIn(r);
      const w = r.host.capabilities.worker;
      let a: any;
      const grew = await growth(async () => {
        a = await r.connector.publish(w, CLIENT, {
          idempotencyKey: "key-000000000001",
          post: mkPost("short-video", ["film.mp4"], "big",
            { transfer: "upload" }) } as never);
      });
      expect(a, JSON.stringify(a)).toMatchObject({ ok: true });
      expect(checked.bytes).toBeUndefined();
      expect(checked.path).toMatch(/file\.mp4$/);
      expect(source).toMatchObject({ source: "FILE_UPLOAD",
        video_size: FILM, chunk_size: 8_000_000 });
      expect(sent.reduce((n, c) => n + c.n, 0)).toBe(FILM);
      expect(Math.max(...sent.map((c) => c.n))).toBeLessThanOrEqual(64e6);
      expect(grew).toBeLessThan(FILM / 4);
    }, 120_000);
});

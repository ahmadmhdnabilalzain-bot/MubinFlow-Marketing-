// 4wj: a film of 600 MiB goes to a Facebook Page as a reel from disk:
// the checker is given a path, the upload is one streamed body with
// the film's size, and the process's memory grows by far less.
import { copyFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";
import {
  FILM, growth, sparseFilm,
} from "../../marketing/tests/marketing/film-kit";
import { CLIENT, fbMeta, link, mkPost, rig } from "./wkit";

describe("a film of 600 MiB", () => {
  it("is sent as a reel from a path, never held whole", async () => {
    const film = await sparseFilm();
    const m = fbMeta();
    let checked: any;
    const r: any = await rig(m.handlers, undefined, () => ({ files: {
      read: async () => { throw new Error("read whole"); },
      readToFile: async (_c: string, _ref: string, to: string) => {
        await copyFile(film.path, to);
        return { ok: true as const, size: film.size };
      }, publicAddress: async () => ({ ok: false as const,
        code: "not-public" as const, message: "no" }) } as never,
    check: async (i: any) => { checked = i; return { ok: true as const }; } }));
    await link(r, "facebook");
    let a: any;
    const grew = await growth(async () => {
      a = await r.connector.publish(r.host.capabilities.worker, CLIENT, {
        idempotencyKey: "key-fb-000009",
        post: mkPost("facebook", "short-video", ["r.mp4"], "Reel") });
    });
    expect(a).toMatchObject({ ok: true, platformPostId: "801" });
    expect(checked.bytes).toBeUndefined();
    expect(checked.path).toMatch(/file\.mp4$/);
    const up = r.seen.find((c: any) => c.url.includes("rupload"))!;
    expect(up.file.size).toBe(FILM);
    expect(up.headers).toMatchObject({ offset: "0",
      file_size: String(FILM) });
    expect(up.body).toBeUndefined();
    expect(grew).toBeLessThan(FILM / 4);
  }, 120_000);
});

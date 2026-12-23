// 4wj: a film of 600 MiB goes to YouTube in pieces from disk, by the
// resumable upload's own Content-Range, with a checker that takes a
// path; the process's memory grows by far less than the film.
import { copyFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";
import {
  FILM, growth, MiB, sparseFilm,
} from "../../marketing/tests/marketing/film-kit";
import { empty, json, mkPost, publish, ready, ytServer } from "./wkit";

describe("a film of 600 MiB", () => {
  it("is sent in pieces, resumed by ranges, from a path", async () => {
    const film = await sparseFilm();
    const sizes: number[] = [];
    const ranges: string[] = [];
    const total = Math.ceil(FILM / (8 * MiB));
    const puts = Array.from({ length: total }, (_, i) => (r: any) => {
      sizes.push(r.body.length);
      ranges.push(r.headers["content-range"]);
      r.body = new Uint8Array(); // the fake's record lets go of it
      return i === total - 1 ? json(201, { id: "vidDemo0001",
        status: { uploadStatus: "uploaded" } })
        : empty(308, { range: `bytes=0-${(i + 1) * 8 * MiB - 1}` });
    });
    const s = ytServer({ puts });
    let checked: any;
    const r = await ready(s.handlers, [], { files: {
      read: async () => { throw new Error("read whole"); },
      readToFile: async (_c: string, _ref: string, to: string) => {
        await copyFile(film.path, to);
        return { ok: true as const, size: film.size };
      } } as never, check: async (i: any) => {
      checked = i;
      return { ok: true };
    } });
    let a: any;
    const grew = await growth(async () => {
      a = await publish(r, mkPost("long-video", ["film.mp4"], "Big film"));
    });
    expect(a).toMatchObject({ ok: true, platformPostId: "vidDemo0001" });
    expect(checked.bytes).toBeUndefined();
    expect(checked.path).toMatch(/file\.mp4$/);
    expect(sizes.reduce((n, x) => n + x, 0)).toBe(FILM);
    expect(Math.max(...sizes)).toBe(8 * MiB);
    expect(ranges[0]).toBe(`bytes 0-${8 * MiB - 1}/${FILM}`);
    expect(ranges.at(-1)).toMatch(new RegExp(`-${FILM - 1}/${FILM}$`));
    expect(grew).toBeLessThan(FILM / 4);
  }, 120_000);
});

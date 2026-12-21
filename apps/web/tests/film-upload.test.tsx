// The client's film upload control (4wj): it asks for an address, sends
// the file there with progress, and has the server check it after; every
// refusal reaches the person in words. The two seams stand in for the
// browser's fetch and XHR.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { FilmUpload } from "../src/components/client/film-upload";
import { sendFilm, type Seams } from "../src/lib/film-upload";

const film = (name = "film.mp4", size = 1000) =>
  ({ name, size }) as unknown as File;

type J = Record<string, unknown>;
function seams(o: { ask?: J; askStatus?: number; putStatus?: number;
  finish?: J; finishStatus?: number } = {}) {
  const log: string[] = [];
  const progress: [number, number][] = [];
  const s: Seams = {
    call: async (path) => {
      log.push(`call ${path}`);
      return path === "/client/upload" ? { status: o.askStatus ?? 200,
        json: o.ask ?? { ok: true, upload: "demo/pending/media.x.mp4",
          url: "https://store.example/put?sig=1", method: "PUT",
          headers: {} } }
        : { status: o.finishStatus ?? 200, json: o.finish ?? { ok: true,
          ref: "demo/media/abc.mp4", size: 1000 } };
    },
    put: async (to, _f, onProgress) => {
      log.push(`put ${to.url}`);
      for (const n of [250, 500, 1000]) { onProgress(n, 1000);
        progress.push([n, 1000]); }
      return { status: o.putStatus ?? 200 };
    },
  };
  return { s, log, progress };
}

describe("sending a film", () => {
  it("asks, sends straight to the address with progress, then checks",
    async () => {
      const { s, log } = seams();
      const seen: number[] = [];
      const r = await sendFilm(film(), s, (a, t) =>
        seen.push(Math.round(100 * a / t)));
      expect(r).toEqual({ ok: true, ref: "demo/media/abc.mp4", size: 1000 });
      expect(log).toEqual(["call /client/upload",
        "put https://store.example/put?sig=1", "call /client/upload/finish"]);
      expect(seen).toEqual([25, 50, 100]);
    });
  it("passes the server's words on when the file is refused up front",
    async () => {
      const why = "the file is 3.0 GB; a media file may be at most 2.0 GB";
      const { s, log } = seams({ askStatus: 422, ask: { ok: false, why } });
      expect(await sendFilm(film("big.mp4", 3 * 1024 ** 3), s))
        .toEqual({ ok: false, why });
      expect(log).toEqual(["call /client/upload"]); // nothing was sent
    });
  it("passes the server's words on when the file is refused after",
    async () => {
      const why = "the file says it is mp4 but its contents are not a "
        + "type we know; send the original file";
      const { s } = seams({ finishStatus: 422,
        finish: { ok: false, why } });
      expect(await sendFilm(film(), s)).toEqual({ ok: false, why });
    });
  it("says in words when the send fails or the address ran out",
    async () => {
      const a = await sendFilm(film(), seams({ putStatus: 500 }).s);
      expect(a).toMatchObject({ ok: false });
      expect((a as { why: string }).why).toMatch(/Check your connection/);
      const b = await sendFilm(film(), seams({ putStatus: 403 }).s);
      expect((b as { why: string }).why).toMatch(/has expired/);
      const down: Seams = { call: async () => { throw new Error("x"); },
        put: async () => ({ status: 200 }) };
      expect((await sendFilm(film(), down) as { why: string }).why)
        .toMatch(/could not be sent/);
    });
});

describe("the control", () => {
  it("shows a file input that takes films, sound and pictures", () => {
    const html = renderToStaticMarkup(<FilmUpload words={{
      choose: "Choose a film", hint: "Up to 2 GB each",
      sending: "Sending {name}: {pct}%", done: "{name} is kept ({size})." }}
    />);
    expect(html).toContain('type="file"');
    expect(html).toContain("Choose a film");
    expect(html).toContain(".mp4");
    expect(html).toContain("Up to 2 GB each");
    expect(html).not.toContain("<progress"); // none until a file is sent
  });
});

// Page script for the web-b hls browser test. The query picks the run:
// engine (native or hlsjs), lang, buf (buffer seconds), bad=1 (a master
// playlist that does not exist) and none=1 (no engine can play). The
// handle lands on window.__h, the logs on window.__log.
import { detectEnv } from "../src/capabilities";
import { mountHls, type Engine, type HlsFilm, type RungEvent }
  from "../src/web-b/hls";

const q = new URLSearchParams(location.search);
const w = window as unknown as Record<string, unknown>;
const log = { rungs: [] as RungEvent[], states: [] as [string, string,
  number][] };
w["__log"] = log;

async function main() {
  const film = (await (await fetch("/film/hls.json")).json()) as HlsFilm;
  if (q.get("bad")) film.master = "nope.m3u8";
  const engine = q.get("engine") as Engine | null;
  const buf = Number(q.get("buf") ?? 0);
  w["__h"] = mountHls({
    host: document.getElementById("host")!, base: `${location.origin}/film/`,
    film, env: detectEnv(), lang: q.get("lang") === "ar" ? "ar" : "en",
    ...(engine ? { prefer: engine } : {}),
    ...(q.get("none") ? { support: { native: false, hlsjs: false } } : {}),
    ...(buf ? { bufferSeconds: buf } : {}),
    onRung: (e) => log.rungs.push(e),
    onState: (s, why) => log.states.push([s, why,
      Math.round(performance.now())]),
  });
  w["__ready"] = true;
}
void main();

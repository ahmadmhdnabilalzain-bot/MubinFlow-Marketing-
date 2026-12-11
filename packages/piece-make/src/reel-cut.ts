import { renderFilm, timelineOf, type Film } from "./film";
import type { Ctx } from "./run";
import { Stop } from "./run";

export const filmOf = renderFilm;

/** The cut of dressed shots and sound; a failure is a render stop. */
export async function film(c: Ctx, files: string[], secs: number[],
  sound: string): Promise<Film> {
  try {
    const t = timelineOf(files.map((file, i) => ({ file,
      seconds: secs[i] as number })), sound, c.canvas);
    return await renderFilm(t, c.refs, `${c.dir}/film`, c.log);
  } catch (e) {
    throw new Stop("render", e instanceof Error ? e.message : String(e));
  }
}

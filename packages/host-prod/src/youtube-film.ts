// Whether others can still watch a film, and its title, as YouTube's
// public oEmbed address answers (no key, no cost).
import type { Http } from "@payroll/marketing-connect-zernio";

export type Film = { title: string } | "gone" | "unknown";
export type FilmLookup = (id: string) => Promise<Film>;

/** "gone": private, removed, or not allowed to be shown elsewhere. */
export const filmLookup = (http: Http): FilmLookup => async (id) => {
  const film = `https://www.youtube.com/watch?v=${id}`;
  const r = await http({ method: "GET", headers: {}, url:
    "https://www.youtube.com/oembed?format=json&url="
      + encodeURIComponent(film) }).catch(() => null);
  if (!r) return "unknown";
  if ([401, 403, 404].includes(r.status)) return "gone";
  const title = (r.body as { title?: unknown } | null)?.title;
  return r.status === 200 && typeof title === "string" && title
    ? { title } : "unknown";
};

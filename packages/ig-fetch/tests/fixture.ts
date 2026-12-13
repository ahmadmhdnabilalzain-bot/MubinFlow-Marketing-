// Invented responses shaped like what the parser reads. Nothing here
// was downloaded from anywhere.
import type { HttpResponse } from "../src";

const img = (w: number, n: string) => ({
  width: w, height: w, url: `https://cdn.test/${n}_${w}.jpg` });

export function node(code: string, o: Record<string, unknown> = {}) {
  return { code, pk: `id_${code}`, media_type: 1, taken_at: 1_760_000_000,
    caption: { text: `Nook ${code} #Nursery #nursery #Oak_cot` },
    like_count: 10, comment_count: 2,
    image_versions2: { candidates: [img(320, code), img(1080, code)] },
    original_width: 1080, original_height: 1350, ...o };
}

export const reel = (code: string, cm?: unknown) => node(code, {
  media_type: 2, video_duration: 12.5, play_count: 900,
  video_versions: [
    { width: 480, height: 854, url: `https://cdn.test/${code}_s.mp4` },
    { width: 720, height: 1280, url: `https://cdn.test/${code}.mp4` }],
  clips_metadata: cm, location: { name: "Dubai Marina" } });

export const carousel = (code: string) => node(code, {
  media_type: 8, timeline_pin_info: { time_pinned: 1 },
  carousel_media: [1, 2, 3].map((n) => node(`${code}${n}`,
    n === 2 ? { media_type: 2, video_versions: [
      { width: 720, height: 720, url: `https://cdn.test/${code}2.mp4` }] }
      : {})) });

export function timeline(nodes: unknown[], next: string | null):
HttpResponse {
  return { status: 200, headers: {}, text: JSON.stringify({ data: {
    xdt_api__v1__feed__user_timeline_graphql_connection: {
      edges: nodes.map((n) => ({ node: n })),
      page_info: { has_next_page: next !== null, end_cursor: next } } } }) };
}

export const profilePage: HttpResponse = { status: 200, headers: {},
  text: "<html><body>nook</body></html>" };
export const tooMany: HttpResponse = { status: 429, headers: {},
  text: "{}" };

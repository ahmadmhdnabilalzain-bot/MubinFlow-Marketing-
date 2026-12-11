// Higgsfield film rows added in round 8 (HA1), read on 2026-12-11 from
// the console's catalogue (https://dash.higgsfield.ai/api/v2/catalog-
// models/, the list https://open.higgsfield.ai/explore loads) and the
// study `docs/benchmarks/higgsfield/video-wan-and-happy.md` (read
// 2026-12-10). The pages for developers (https://docs.higgsfield.ai/
// docs/models/video-generation.md, read 2026-12-11) document neither
// model, so no request schema was read: `f` is empty, no field name is
// guessed, and `needs` makes the adapter refuse the row until a page
// names the fields. Lengths, sizes and ratios are the study's, from the
// connector's catalogue, not from a page for developers.
// Both rows are candidates, proof pending: neither is a default (4di).
import type { HfModel } from "./hf-types";

const CONSOLE = "https://dash.higgsfield.ai/api/v2/catalog-models/";
const NO_SCHEMA = "request schema (no page for developers)";

export const HF_FILM_C: readonly HfModel[] = [
  { id: "alibaba/happy-wan/text-to-video",
    name: "Happy Wan: Text to video (candidate, proof pending)",
    kind: "film-words", page: CONSOLE, f: {}, res: ["480p", "720p",
    "1080p"], ratios: ["auto", "21:9", "16:9", "4:3", "1:1", "3:4", "9:16"],
    secs: [2, 45], snd: "none", pics: 50, videos: 10, audios: 10,
    needs: [NO_SCHEMA] },
  { id: "alibaba/happy-wan-prime/text-to-video",
    name: "Happy Wan Prime: Text to video (candidate, proof pending)",
    kind: "film-words", page: CONSOLE, f: {}, res: ["480p", "720p",
    "1080p"], ratios: ["auto", "21:9", "16:9", "4:3", "1:1", "3:4", "9:16"],
    secs: [2, 45], snd: "none", pics: 50, videos: 10, audios: 10,
    needs: [NO_SCHEMA] },
];

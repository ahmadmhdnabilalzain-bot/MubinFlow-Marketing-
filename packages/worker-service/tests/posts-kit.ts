// The post step's stand-ins: released documents and a small store.
export const HASH = "ab".repeat(32);
export const AT = "2026-12-21T06:00:00.000Z";
export const IDS = ["rim_202612_001", "rim_202612_002"];

export const doc = (artifact: string, key: string | undefined,
  body: object, status = "released", version = 1) => ({ key,
  period: "2026-12-01-31d", body,
  envelope: { artifact, version, status } });

export const calendar = (type = "reel", platform = "instagram",
  language = "en") => doc("content-calendar", undefined, {
  postSlots: IDS.map((id) => ({ id, slot: "2026-12-28 19:30",
    platform })),
  postContent: IDS.map((id) => ({ id, contentType: type,
    made: "studio" })),
  postMessage: IDS.map((id) => ({ id, language, hook: "New roast" })) });

export const film = (key: string, status?: string) => doc(
  "video-deliverable", key, { files: [{ fileHash: HASH }] }, status);
export const deck = (key: string, files: object[]) => doc(
  "design-deliverable", key, { assets: { files } });
export const copy = (key: string, words: string, version = 1,
  status = "released") => doc("copy-deliverable", key, { assets: [
  { language: "en", body: [{ words }] },
  { language: "ar", body: [{ words: "طازج اليوم." }] }] }, status, version);

const jobs = ["a", "b", "c", "d"].map((c) =>
  ({ result: `acme/media/${c.repeat(24)}.jpg` })).concat(
  { result: `acme/media/${HASH.slice(0, 24)}.mp4` });

export function store(docs: object[]) {
  const all: Record<string, Map<string, any>> = {
    post: new Map(), action: new Map() };
  const rows = (xs: any[]) => ({ ok: true,
    records: xs.map((record) => ({ record: structuredClone(record),
      version: 1 })) });
  return { all, docs, s: {
    list: async (_c: string, col: string) => col === "document"
      ? rows(docs) : col === "media-job" ? rows(jobs)
        : col === "capability" || col === "job" ? rows([])
          : rows([...all[col]!.values()]),
    get: async (_c: string, col: string, id: string) =>
      all[col]!.has(id) ? { ok: true, version: 1,
        record: structuredClone(all[col]!.get(id)) } : { ok: false },
    create: async (_c: string, col: string, r: any) => {
      if (all[col]!.has(r.id)) return { ok: false, code: "exists" };
      all[col]!.set(r.id, r);
      return { ok: true };
    },
    replace: async (_c: string, col: string, r: any) => {
      all[col]!.set(r.id, r);
      return { ok: true };
    } } as never };
}

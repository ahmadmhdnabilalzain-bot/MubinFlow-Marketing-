// Where each tool names its pictures in its answer. A tool absent here
// shows nothing. `strict` marks a list that holds pictures only: a
// member that is no picture is reported. A list of files of any kind
// (`web_capture`) skips what is not a picture without a word.
export type Source = { ref: string; name?: string; strict: boolean };

const TYPES: Record<string, string> = { png: "image/png",
  jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp" };

/** The media type a name or reference ends in, if it is a picture. */
export function typeOf(name: string): string | undefined {
  return TYPES[name.split(".").pop()?.toLowerCase() ?? ""];
}

type Obj = Record<string, unknown>;
const obj = (x: unknown): Obj => x && typeof x === "object" ? x as Obj : {};
const list = (x: unknown): unknown[] => Array.isArray(x) ? x : [];
const str = (x: unknown): string | undefined =>
  typeof x === "string" && x ? x : undefined;

function pictures(o: Obj): Source[] {
  return list(o["pictures"]).map((p) => ({ ref: str(obj(p)["ref"]) ?? "",
    strict: true }));
}

const shot = (o: Obj): Source[] => str(o["picture"])
  ? [{ ref: str(o["picture"])!, strict: false }] : [];

const READERS: Record<string, (o: Obj) => Source[]> = {
  site_look: pictures,
  site_check: pictures,
  order_pictures: shot,
  // the pictures a judging seat is shown with the document
  artifact_read: (o) => pictures({ pictures: o["madePictures"] }),
  web_capture: (o) => list(o["files"]).map((f) => ({
    ref: str(obj(f)["id"]) ?? "", ...(str(obj(f)["name"]) ? { name:
      str(obj(f)["name"])! } : {}), strict: false })),
  // 4ox: frames and the contact sheet are cut from a film, so a model
  // is shown neither; only a rendered picture file is (never a film).
  media_render: (o) => str(o["file"]) ? [{ ref: str(o["file"])!,
    strict: false }] : [],
  media_make: (o) => str(o["file"]) ? [{ ref: str(o["file"])!,
    strict: false }] : [],
};

/** The tools whose answers carry pictures. */
export const PICTURE_TOOLS = Object.keys(READERS);

/** The pictures a tool's answer names, first to last, each once. */
export function sourcesOf(tool: string, output: unknown): Source[] {
  const read = READERS[tool];
  if (!read) return [];
  const seen = new Set<string>();
  return read(obj(output)).filter((s) => {
    if (seen.has(s.ref)) return false;
    seen.add(s.ref);
    return true;
  });
}

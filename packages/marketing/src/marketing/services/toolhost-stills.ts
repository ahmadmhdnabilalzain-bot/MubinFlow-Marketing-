// `order_pictures`, the files: stills from a recording the client sent,
// chosen by looking, and pictures it uploaded. Both file by the same
// road as a walk's pictures.
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  type MarketingOrderPicturesInput,
} from "@payroll/contract";
import { marketingOk } from "../ports";
import {
  marketingFilePicture,
} from "./toolhost-material";
import { marketingPermission, NO_YES } from "./toolhost-consent";
import {
  marketingToolNo, type MarketingToolAnswer, type MarketingToolEnv,
} from "./toolhost-types";

const PICTURE = /\.(png|jpe?g|webp)$/i;
/** Narrower than this reads badly on a page. */
const MIN_WIDTH = 700;
/** Pictures longer than this are shrunk before a model sees them
 * (`@payroll/marketing-vision`, limits). */
const SHOWN_LONG_EDGE = 1568;

const tools = () => import("@payroll/video-tools");
const refused = (why: string) =>
  marketingOk({ output: { asData: true, status: "refused", why } });

/** The client's file on disk, in a folder the caller removes. */
async function onDisk(env: MarketingToolEnv, ref: string, dir: string) {
  const file = join(dir, `in.${ref.split(".").pop() ?? "bin"}`);
  const r = await env.ports.files.readToFile(env.run.client, ref, file);
  return r.ok ? file : null;
}

async function withDir<T>(f: (dir: string) => Promise<T>): Promise<T> {
  const dir = mkdtempSync(join(tmpdir(), "mf-stills-"));
  try { return await f(dir); } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

type Road = { file: string; name: string; shows: string; source: string;
  from: "video" | "upload";
  clientSaid: MarketingOrderPicturesInput["clientSaid"];
  product: string | undefined;
  names: MarketingOrderPicturesInput["names"] };

/** Checks, covers with a yes, and files. */
async function fileIt(env: MarketingToolEnv, r: Road, dir: string):
  Promise<MarketingToolAnswer> {
  // the file itself is the material: a recording's still names it too
  const may = await marketingPermission(env,
    { material: r.source.split("#")[0]!, use: "upload" }, r.clientSaid,
    "sent this file to us themselves");
  if (!may.ok) return refused(may.why);
  const v = await tools();
  let m = v.measurePicture(r.file);
  if (m.spread < 4) return refused("the picture is blank");
  if (m.width < MIN_WIDTH) {
    return refused(`the picture is ${m.width} pixels wide: too small to `
      + "read at the size shown; ask for a larger one");
  }
  let file = r.file;
  if (r.names?.length) {
    if (!may.yes) return refused(NO_YES);
    // the boxes are in the pixels of the shrunk picture that was shown
    const k = Math.max(1, Math.max(m.width, m.height) / SHOWN_LONG_EDGE);
    file = v.coverBoxes(r.file, join(dir, "covered.png"), r.names.map((b) =>
      ({ x: Math.floor(b.x * k), y: Math.floor(b.y * k),
        w: Math.ceil(b.w * k), h: Math.ceil(b.h * k) })));
    m = v.measurePicture(file);
  }
  return marketingFilePicture(env, { product: r.product, file,
    name: r.name, shows: r.shows,
    source: r.source, from: r.from, permission: may.line, width: m.width,
    height: m.height, covered: r.names?.length ? ["names or figures"]
      : [] });
}

/** `look` shows an upload; `upload` files it after you have looked. */
export async function marketingUpload(env: MarketingToolEnv,
  i: MarketingOrderPicturesInput): Promise<MarketingToolAnswer> {
  const ref = i.file;
  if (!ref || !PICTURE.test(ref)) return refused("give a picture file");
  if (i.do === "look") {
    return marketingOk({ output: { asData: true, status: "shown",
      picture: ref } });
  }
  if (!i.name || !i.shows) {
    return marketingToolNo("bad-input", "upload needs name and shows");
  }
  return withDir(async (dir) => {
    const file = await onDisk(env, ref, dir);
    return file ? fileIt(env, { file, name: i.name!, shows: i.shows!,
      source: ref, from: "upload", clientSaid: i.clientSaid,
      product: i.product,
      names: i.names }, dir) : refused("that picture cannot be read");
  });
}

/** Closed to every agent (LEDGER 4ox): `order_pictures` refuses `sheet`
 * and `still` before this. Kept for a road where no model looks. */
export async function marketingStills(env: MarketingToolEnv,
  i: MarketingOrderPicturesInput): Promise<MarketingToolAnswer> {
  const ref = i.file;
  if (!ref) return marketingToolNo("bad-input", "give the recording's file");
  return withDir(async (dir) => {
    const video = await onDisk(env, ref, dir);
    if (!video) return refused("that file cannot be read");
    const v = await tools();
    try {
      const s = await v.stillSheet(video, join(dir, "sheet"));
      if (i.do === "sheet") return sheetAnswer(env, s);
      const c = s.candidates.find((x) => x.n === i.n);
      if (!c) return marketingToolNo("bad-input", "still needs n");
      const still = v.stillAt(video, join(dir, "still.png"), c.seconds);
      // without a name it is only shown, to be read before filing
      if (!i.name || !i.shows) return await stillShown(env, still);
      return await fileIt(env, { file: still, name: i.name, shows: i.shows,
        source: `${ref}#t=${c.seconds}`, from: "video",
        clientSaid: i.clientSaid, names: i.names, product: i.product },
      dir);
    } catch (e) {
      if (e instanceof v.StillsError) return refused(e.message);
      throw e;
    }
  });
}

async function stillShown(env: MarketingToolEnv, file: string):
  Promise<MarketingToolAnswer> {
  const put = await env.ports.files.put(env.run.client, {
    purpose: "evidence", bytes: new Uint8Array(readFileSync(file)),
    extension: "png" });
  return put.ok ? marketingOk({ output: { asData: true, status: "shown",
    picture: put.ref, next: "call again with name and shows to file" } })
    : marketingToolNo("store-failed", put.message);
}

async function sheetAnswer(env: MarketingToolEnv, s: { sheet: string;
  candidates: { n: number; seconds: number }[] }):
  Promise<MarketingToolAnswer> {
  const put = await env.ports.files.put(env.run.client, {
    purpose: "evidence", bytes: new Uint8Array(readFileSync(s.sheet)),
    extension: "png" });
  return put.ok ? marketingOk({ output: { asData: true, status: "sheet",
    picture: put.ref, candidates: s.candidates } })
    : marketingToolNo("store-failed", put.message);
}

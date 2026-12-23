// A client's own 3D model for one job. POST takes a .glb or .gltf,
// checks it and keeps the tidied copy under the client's own folder;
// a file that fails is refused in plain words and nothing is kept.
// GET gives the kept model back, only to a person of the same client.
// The model is the client's own: it is never shared with another client.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { NextResponse, type NextRequest } from "next/server";
import { maintenanceReply } from "../../../../lib/maintenance";
import { isJob } from "../../../../lib/preview-link";
import { kit } from "../../../../server/host";
import { currentSeat } from "../../../../server/seat";
import {
  checkModel, MAX_FORM_BYTES, MAX_UPLOAD_BYTES,
} from "../../../../../../../packages/site-runtime/src/scenes/client-model";

const CLIENT = /^[a-z0-9][a-z0-9-]{1,62}$/;
const folder = () => process.env.MARKETING_MODEL_FOLDER ?? null;
const say = (status: number, why: string) => NextResponse.json({ ok: false,
  why }, { status, headers: { "cache-control": "no-store" } });

async function mine(job: string) {
  const seat = await currentSeat();
  if (!seat) return { err: say(401, "Sign in to send a model.") };
  if (seat.reader !== "client" || !seat.client
    || !CLIENT.test(seat.client)) {
    return { err: say(403, "Only a client's own people send a model.") };
  }
  const dir = folder();
  if (!dir || !isJob(job)) return { err: say(404, "No such job.") };
  return { client: seat.client, dir: join(dir, seat.client, job) };
}

const FORM_TOO_BIG = "The file is too large for a form. Send it as the "
  + "body of the request, up to 200 MB.";

/** The model sent: as a form (small), or as the body of the request
 * (up to 200 MB), which is stored in pieces through the Files port and
 * never held whole by this server before it is checked. */
async function sent(req: NextRequest, client: string):
Promise<{ name: string; bytes: Uint8Array } | NextResponse> {
  if (!(req.headers.get("content-type") ?? "").startsWith("multipart/")) {
    return streamed(req, client);
  }
  // a form is read whole, so its stated size is checked first
  const length = Number(req.headers.get("content-length") ?? NaN);
  if (length > MAX_FORM_BYTES + 1024 * 1024) return say(413, FORM_TOO_BIG);
  const form = await req.formData().catch(() => null);
  const file = form?.get("model");
  if (!(file instanceof File)) return say(400, "Choose a model file.");
  if (file.size > MAX_FORM_BYTES) return say(413, FORM_TOO_BIG);
  return { name: file.name, bytes: new Uint8Array(await file.arrayBuffer()) };
}

/** The file's name from the header; empty when badly encoded. */
function fileName(raw: string) {
  try { return decodeURIComponent(raw); } catch { return ""; }
}

async function streamed(req: NextRequest, client: string) {
  const name = fileName(req.headers.get("x-file-name") ?? "");
  const ext = name.toLowerCase().split(".").pop() ?? "";
  if (!req.body || !name) return say(400, "Choose a model file.");
  const files = (await kit()).ports.files;
  const put = await files.putStream(client, { purpose: "model",
    extension: /^[a-z0-9]{1,8}$/.test(ext) ? ext : "bin",
    stream: req.body as unknown as AsyncIterable<Uint8Array> });
  if (!put.ok) return say(413, `${put.message}. Reduce its textures or `
    + "its detail.");
  const got = await files.read(client, put.ref);
  await files.remove(client, put.ref);
  return got.ok ? { name, bytes: got.bytes }
    : say(422, "The file could not be read back.");
}

export async function POST(req: NextRequest,
  { params }: { params: Promise<{ job: string }> }) {
  const down = maintenanceReply(new URL(req.url).pathname);
  if (down) return down;
  const { job } = await params;
  const who = await mine(job);
  if (who.err) return who.err;
  const got = await sent(req, who.client);
  if (got instanceof NextResponse) return got;
  if (got.bytes.length > MAX_UPLOAD_BYTES) {
    return say(413, "The file is too large. Reduce its textures or detail.");
  }
  const r = await checkModel({ name: got.name, client: who.client,
    job, bytes: got.bytes });
  if (!r.ok) return say(422, r.why);
  await mkdir(who.dir, { recursive: true });
  await writeFile(join(who.dir, "model.glb"), r.glb);
  await writeFile(join(who.dir, "model.json"), JSON.stringify({
    record: r.record, measure: r.measure, phoneFits: r.phoneFits,
    steps: r.steps }));
  return NextResponse.json({ ok: true, measure: r.measure,
    phoneFits: r.phoneFits, scene: { ...r.scene,
      glbUrl: `/client/model/${job}` } });
}

export async function GET(req: NextRequest,
  { params }: { params: Promise<{ job: string }> }) {
  const down = maintenanceReply(new URL(req.url).pathname);
  if (down) return down;
  const { job } = await params;
  const who = await mine(job);
  if (who.err) return who.err;
  try {
    const bytes = await readFile(join(who.dir, "model.glb"));
    return new NextResponse(new Uint8Array(bytes), { headers: {
      "content-type": "model/gltf-binary",
      "cache-control": "private, no-store",
      "x-content-type-options": "nosniff" } });
  } catch { return say(404, "No model kept for this job."); }
}

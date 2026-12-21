// A client's own 3D model for one job. POST takes a .glb or .gltf,
// checks it and keeps the tidied copy under the client's own folder;
// a file that fails is refused in plain words and nothing is kept.
// GET gives the kept model back, only to a person of the same client.
// The model is the client's own: it is never shared with another client.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { NextResponse, type NextRequest } from "next/server";
import { isJob } from "../../../../lib/preview-link";
import { currentSeat } from "../../../../server/seat";
import { checkModel, MAX_UPLOAD_BYTES }
  from "../../../../../../../packages/site-runtime/src/scenes/client-model";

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

export async function POST(req: NextRequest,
  { params }: { params: Promise<{ job: string }> }) {
  const { job } = await params;
  const who = await mine(job);
  if (who.err) return who.err;
  const form = await req.formData().catch(() => null);
  const file = form?.get("model");
  if (!(file instanceof File)) return say(400, "Choose a model file.");
  if (file.size > MAX_UPLOAD_BYTES) {
    return say(413, "The file is too large. Reduce its textures or detail.");
  }
  const r = await checkModel({ name: file.name, client: who.client,
    job, bytes: new Uint8Array(await file.arrayBuffer()) });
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

export async function GET(_: NextRequest,
  { params }: { params: Promise<{ job: string }> }) {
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

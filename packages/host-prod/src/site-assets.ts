// The asset records of a website's files, filed by the host: the
// client's uploads as they reach the order's folder, and at delivery
// what the build made (its notes) and every copy of an upload. A file
// nothing here accounts for stays unrecorded, and delivery refuses it.
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { marketingRecordAsset, marketingRecordUpload }
  from "@payroll/marketing/marketing";
import type { ProdHost } from "./build";

const shaOf = (b: Uint8Array) =>
  createHash("sha256").update(b).digest("hex");

const uploadsOf = (orderDir: string) => {
  const dir = path.join(orderDir, "uploads");
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).map((name) => ({ name,
    bytes: fs.readFileSync(path.join(dir, name)) }));
};

export async function recordUploads(h: ProdHost, client: string,
  job: string, orderDir: string): Promise<void> {
  for (const u of uploadsOf(orderDir)) {
    const r = await marketingRecordUpload(h.ports.store, { client,
      jobNumber: job, ...u, at: h.time.iso() });
    if (!r.ok) console.warn(`upload record ${u.name}: ${r.message}`);
  }
}

type Note = { path: string; origin: string };

function notesOf(orderDir: string): Note[] {
  try {
    return JSON.parse(fs.readFileSync(path.join(orderDir,
      "build-provenance.json"), "utf8")) as Note[];
  } catch { return []; }
}

type Capture = { sha256: string; source: string; date: string;
  allowedBy: string };

/** The screens the agency captured, as the order records them. */
function capturesOf(orderDir: string): Capture[] {
  try {
    return (JSON.parse(fs.readFileSync(path.join(orderDir, "order.json"),
      "utf8")) as { agencyCaptures?: Capture[] }).agencyCaptures ?? [];
  } catch { return []; }
}

type MadeRecord = { files?: string[]; loop?: { job?: string;
  render?: { model?: string; route?: string } } };

/** The pictures the order's own steps made, by their bytes: the model,
 * route and loop record their licence line names. */
export function madeOf(orderDir: string) {
  const out = new Map<string, { model: string; route: string;
    loop: string }>();
  let records: MadeRecord[] = [];
  try {
    records = (JSON.parse(fs.readFileSync(path.join(orderDir,
      "order.json"), "utf8")) as { records?: MadeRecord[] }).records ?? [];
  } catch { return out; }
  for (const r of records) {
    const { job, render } = r.loop ?? {};
    if (!job || !render?.model || !render.route) continue;
    for (const f of r.files ?? []) {
      const at = path.join(orderDir, "pictures", path.basename(f));
      if (!fs.existsSync(at)) continue;
      out.set(shaOf(fs.readFileSync(at)), { model: render.model,
        route: render.route, loop: job });
    }
  }
  return out;
}

/** Files the records of a built site before it is delivered. A refused
 * or standing record is left to the delivery's own check. */
export async function fileSiteAssets(h: ProdHost, client: string,
  job: string, orderDir: string,
  built: readonly { path: string; bytes: Uint8Array }[]) {
  const file = (rec: object) => marketingRecordAsset(h.ports.store,
    { client, jobNumber: job, at: h.time.iso(), ...rec } as never);
  const uploads = uploadsOf(orderDir);
  const captures = capturesOf(orderDir);
  const pictures = madeOf(orderDir);
  for (const f of built) {
    const sha256 = shaOf(f.bytes);
    const up = uploads.find((u) => shaOf(u.bytes) === sha256);
    if (up) {
      await file({ path: f.path, origin: "client-supplied", sha256,
        upload: `uploads/${up.name}`, by: client });
      continue;
    }
    const shot = captures.find((c) => c.sha256 === sha256);
    if (shot) {
      await file({ path: f.path, origin: "agency-capture", sha256,
        source: shot.source, capturedOn: shot.date,
        allowedBy: shot.allowedBy });
      continue;
    }
    const picture = pictures.get(sha256);
    if (picture) {
      await file({ path: f.path, origin: "made", sha256, ...picture });
    }
  }
  // parents (fonts have none) are filed before what was made from them
  const notes = notesOf(orderDir);
  for (const n of notes.filter((x) => x.origin !== "derived")) {
    await file(n);
  }
  for (const n of notes.filter((x) => x.origin === "derived")) {
    await file(n);
  }
}

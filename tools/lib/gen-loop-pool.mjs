// Step 1 of the loop: the job's service segments of the knowledge pool
// (tools/lib/knowledge-pool.mjs, LEDGER 4tt-4tz). Without a stub the
// job's services open their rules segments whole (every ban and must,
// as the door carries them); the rest of the pool is one `pool.mjs
// open` away. A job may still name `segments`, or a test `cfg.stubPool`,
// each a list of files that exist in the repository.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { LoopRefusal } from "./gen-loop-config.mjs";
import { poolRecord, resolveServices } from "./knowledge-pool.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  "..", "..");
export const POOL_MODULE = path.join(ROOT, "tools", "lib",
  "knowledge-pool.mjs");

/** { services: [service], segments: [{ id: "<service>/<segment>", sha,
 * text }] } (W-POOL's shape, LEDGER 4tz) or a refusal. */
export function openPool(job, root = ROOT, cfg = {}) {
  const services = job.services ?? (job.service ? [job.service] : []);
  if (services.length === 0) throw new LoopRefusal(`job ${job.id} names `
    + "no service, so it opens no pool segment");
  const own = (v) => cfg.stubPool?.[v] ?? cfg.stubPool?.default ?? [];
  if (job.segments === undefined && !services.some((v) => own(v).length)) {
    return openReal(resolveServices(services, root), root);
  }
  const segs = job.segments ?? services.flatMap((v) => own(v).map((x) =>
    ({ ...x, id: `${v}/${x.id}` })));
  if (segs.length === 0) throw new LoopRefusal(`job ${job.id} opened `
    + `no segment of the ${job.service} pool`);
  const segments = segs.map((s) => {
    const files = s.files ?? [];
    if (!s.id || files.length === 0) throw new LoopRefusal(
      `segment ${s.id ?? "?"} of job ${job.id} has no files`);
    const h = crypto.createHash("sha256");
    let text = "";
    for (const f of files) {
      const p = path.join(root, f);
      if (!fs.existsSync(p)) throw new LoopRefusal(`segment ${s.id}: `
        + `${f} is missing`);
      const b = fs.readFileSync(p);
      h.update(f).update(b);
      text += `\n[${f}]\n${b.toString("utf8")}`;
    }
    return { id: s.id.includes("/") ? s.id : `${services[0]}/${s.id}`,
      sha: h.digest("hex"), text };
  });
  return { services, segments };
}

/** The pool of `services` as one block of text and its segments (id and
 * sha), for a site that puts it into a writer's and a judge's context. */
export function poolBlock(services, cfg = {}, root = ROOT) {
  const p = openPool({ id: "block", services }, root, cfg);
  return { segments: p.segments.map((s) => ({ id: s.id, sha: s.sha })),
    text: p.segments.map((s) => `## segment ${s.id}\n${s.text}`)
      .join("\n\n") };
}

/** The real pool: a record of what the door carries whole (the rules
 * and the order steps of each service). The text is not repeated in the
 * loop's messages: it is already in the call's system text, one block,
 * so a chat or a loop step costs what a seat call costs. */
function openReal(services, root) {
  const r = poolRecord(services, { root });
  return { services, segments: r.segments.map((s) => ({ ...s,
    text: "(carried whole in your system text, as the door packs it)" })) };
}

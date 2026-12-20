// Step 1 of the loop: the job's service segments of the knowledge
// pool. W-POOL owns the real opener (tools/lib/knowledge-pool.mjs,
// and its door record, LEDGER 4tz). Until it lands this is a stub with
// the same shape: a job names its segments, each a list of files that
// exist in the repository; the stub hashes them. TODO: when
// knowledge-pool.mjs exists, call its opener here and delete the stub
// (tools/gen-loop.test.mjs turns red the day the module appears).
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { LoopRefusal } from "./gen-loop-config.mjs";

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

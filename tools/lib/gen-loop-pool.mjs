// Step 1 of the loop: the owner's rules of the job's services (LEDGER
// 5dt). A job may still name `segments`, or a test `cfg.stubPool`, each a
// list of files that exist in the repository, none of the old pool.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { LoopRefusal } from "./gen-loop-config.mjs";
import { ruleSection } from "./ledger-scope.mjs";
import { servicesOf } from "./model-door.mjs";

const POOL = ["skills", "knowledge-index"];
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  "..", "..");
/** { services: [service], segments: [{ id: "<service>/<segment>", sha,
 * text }] } (W-POOL's shape, LEDGER 4tz) or a refusal. */
export function openPool(job, root = ROOT, cfg = {}) {
  const services = job.services ?? (job.service ? [job.service] : []);
  if (services.length === 0) throw new LoopRefusal(`job ${job.id} names `
    + "no service, so it opens no pool segment");
  const own = (v) => cfg.stubPool?.[v] ?? cfg.stubPool?.default ?? [];
  if (job.segments === undefined && !services.some((v) => own(v).length)) {
    return openReal(servicesOf(services, root), root);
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
      const p = path.resolve(root, f);
      if (POOL.some((d) => path.relative(root, p).split(path.sep)[0] === d)) {
        throw new LoopRefusal(`segment ${s.id}: ${f} is in the old pool, `
          + "which no call reads (5dt)");
      }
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

/** The rules of each service of the job. Their text is in the call's
 * system text already (the door), so it is not repeated here. */
function openReal(services, root) {
  return { services, segments: services.map((s) => {
    const r = ruleSection(root, s);
    if (!r) throw new LoopRefusal(`no owner rules for ${s}`);
    return { id: r.id, sha: r.sha,
      text: "(the owner's rules, carried in your system text)" };
  }) };
}

// Dry run, no network at all (LEDGER 4pe: no test generation now):
// builds every call of the three allowed models with the real code and
// prints the request that WOULD be sent, without sending it. For each
// of the 18 functions: (a) the smallest valid input, (b) an input with
// EVERY field of the schema set, files from local bytes uploaded as data
// addresses. Data addresses are shown as type, size and hash only.
//   node --import tsx lab/w-gen-models/dry-run.mts > dry-run.json
import fs from "node:fs";
import list from "../../org/gen-models.json" with { type: "json" };
import schemas from "../../packages/media-gen/src/fal-schemas.json"
  with { type: "json" };
import {
  falSpec, makeUpload, planFalOp, type Upload,
} from "../../packages/media-gen/src";

const b = (...h: (number | string)[]) => Uint8Array.from(h.flatMap((x) =>
  typeof x === "string" ? [...x].map((c) => c.charCodeAt(0)) : [x]));
const FILES: Record<string, Uint8Array> = {
  image: b(0x89, "PNG", 13, 10, 26, 10, 0, 0, 0, 13, "IHDR", 0, 0, 0, 1),
  audio: b("RIFF", 0, 0, 0, 0, "WAVE", "fmt "),
  video: b(0, 0, 0, 32, "ftypisom", 0, 0, 2, 0),
  pdf: b("%PDF-1.7\n"),
};
const kindOf = (f: string) => /audio/.test(f) ? "audio"
  : /video/.test(f) ? "video" : /pdf/.test(f) ? "pdf" : "image";

type P = { t: string; e?: unknown[]; min?: number; max?: number;
  minN?: number; maxN?: number; d?: unknown; req?: number };
const eps = schemas.endpoints as unknown as Record<string, { model: string;
  fn: string; params: Record<string, P> }>;

/** Input and uploads that set every field of an endpoint. */
function full(endpoint: string, onlyRequired: boolean) {
  const input: Record<string, unknown> = {};
  const uploads: Upload[] = [];
  for (const [k, p] of Object.entries(eps[endpoint]!.params)) {
    if (onlyRequired && !p.req) continue;
    if (/(^|_)urls?$/.test(k)) {
      const u = makeUpload(k, `local-${kindOf(k)}-${uploads.length + 1}`,
        FILES[kindOf(k)]!) as Upload;
      if (!("uri" in u)) throw new Error(`${endpoint} ${k}: ${
        (u as { message: string }).message}`);
      uploads.push(u);
      if (p.t === "array") input[k] = []; else input[k] = "";
      continue;
    }
    if (p.t === "boolean") input[k] = p.d ?? false;
    else if (p.e) input[k] = p.d !== undefined && p.d !== null
      && p.e.includes(p.d) ? p.d : p.e[0];
    else if (p.t === "integer" || p.t === "number") input[k] = p.d
      ?? p.min ?? 1;
    else if (p.t === "array") input[k] = Array.from({ length:
      Math.max(p.minN ?? 1, 1) }, () => "the tin");
    else input[k] = k === "prompt" ? "a baker lifts a loaf from the oven"
      : "the tin";
  }
  return { input, uploads };
}

const show = (v: unknown): unknown => typeof v === "string"
  && v.startsWith("data:") ? `<${v.slice(5, v.indexOf(";"))}, ${
    Math.floor((v.length - v.indexOf(",") - 1) * 3 / 4)} bytes>`
  : Array.isArray(v) ? v.map(show) : v;

const CK = { check: { notes: [], sections: [] } };
const out: Record<string, unknown>[] = [];
for (const m of [...list.picture, ...list.video]) {
  for (const f of m.functions) {
    const kinds: [string, boolean][] = [["smallest", true],
      ["every field", false]];
    for (const [name, only] of kinds) {
      const { input, uploads } = full(f.endpoint, only);
      const op: any = planFalOp(m.id, f.fn, input, { ...CK, uploads,
        facts: { inputSeconds: 5, inputPictures: uploads.length } });
      if (!op.endpoint) { out.push({ model: m.id, fn: f.fn, input: name,
        refused: op.message }); continue; }
      const spec = falSpec(op.endpoint, op.body, "x");
      out.push({ model: m.id, fn: f.fn, input: name, request: {
        method: "POST", url: spec.submitUrl, headers: { ...spec.headers,
          authorization: "Key <the key the host holds>" },
        body: Object.fromEntries(Object.entries(op.body).map(([k, v]) =>
          [k, show(v)])) },
      uploads: op.uploads, fields: Object.keys(op.body).length,
      costMicros: op.cost, sent: false });
    }
  }
}
const text = JSON.stringify({ day: new Date().toISOString(),
  note: "Nothing was sent: no network is used by this script.", calls: out },
null, 1);
fs.writeFileSync(new URL("./dry-run.json", import.meta.url), `${text}\n`);
console.log(`${out.length} calls built; refused: ${
  out.filter((x) => x.refused).length}`);
for (const x of out.filter((y) => y.refused)) console.log(x.model, x.fn,
  x.input, x.refused);

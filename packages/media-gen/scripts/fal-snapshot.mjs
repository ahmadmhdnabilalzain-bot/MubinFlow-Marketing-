// Writes src/fal-schemas.json: the input schema of each fal endpoint
// of the three allowed models, read from fal's own OpenAPI
// (https://fal.ai/api/openapi/queue/openapi.json?endpoint_id=<id>).
//   node packages/media-gen/scripts/fal-snapshot.mjs
// Run again to refresh; the diff is the change in fal's schemas.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)),
  "../src/fal-schemas.json");
const LIST = path.join(path.dirname(fileURLToPath(import.meta.url)),
  "../../../org/gen-models.json");

const refs = (x) => x.anyOf?.some((a) => a.$ref);

const flat = (v) => {
  // fal's ImageSize: {width, height} or a preset name.
  if (refs(v)) return { t: "size",
    e: v.anyOf.find((x) => x.enum)?.enum ?? [],
    ...(v.anyOf.some((x) => x.type === "null") ? { null: true } : {}) };
  const o = v.anyOf?.find((x) => x.type !== "null") ?? v;
  const p = { t: o.type };
  if (o.enum) p.e = o.enum;
  if (o.minimum !== undefined) p.min = o.minimum;
  if (o.maximum !== undefined) p.max = o.maximum;
  if (o.minItems !== undefined) p.minN = o.minItems;
  if (o.maxItems !== undefined) p.maxN = o.maxItems;
  if (o.maxLength !== undefined) p.maxLen = o.maxLength;
  if (o.type === "array") p.of = o.items?.$ref ? "object" : o.items?.type;
  if (v.default !== undefined) p.d = v.default;
  if (v.anyOf?.some((x) => x.type === "null")) p.null = true;
  return p;
};

async function read(id) {
  const r = await fetch("https://fal.ai/api/openapi/queue/openapi.json"
    + `?endpoint_id=${id}`);
  if (!r.ok) throw new Error(`${id}: HTTP ${r.status}`);
  const sc = (await r.json()).components.schemas;
  const s = sc[Object.keys(sc).find((k) => k.endsWith("Input"))];
  const params = {};
  for (const [k, v] of Object.entries(s.properties)) {
    params[k] = { ...flat(v), ...(s.required?.includes(k) ? { req: 1 }
      : {}) };
  }
  return params;
}

const list = JSON.parse(fs.readFileSync(LIST, "utf8"));
const out = { readAt: new Date().toISOString().slice(0, 10),
  source: "fal.ai OpenAPI per endpoint", endpoints: {} };
for (const m of [...list.picture, ...list.video, ...(list.recorded ?? [])]) {
  for (const f of m.functions ?? []) {
    out.endpoints[f.endpoint] = { model: m.id, fn: f.fn,
      params: await read(f.endpoint) };
  }
}
const text = `${JSON.stringify(out, null, 1)}\n`;
if (process.argv.includes("--check")) {
  // Reads fal again and says whether the held snapshot still matches:
  // the same endpoints with the same fields (the date is ignored).
  const held = JSON.parse(fs.readFileSync(OUT, "utf8"));
  const same = JSON.stringify(held.endpoints)
    === JSON.stringify(out.endpoints);
  console.log(same ? `snapshot of ${held.readAt} still matches fal`
    : `fal has changed since ${held.readAt}: run without --check`);
  process.exit(same ? 0 : 1);
}
fs.writeFileSync(OUT, text);
console.log(`wrote ${Object.keys(out.endpoints).length} endpoints`);

// Builds the ten sample packs into <out>/<id>/ and <id>.zip, and prints
// what each holds. tsx live/packs.ts <out dir> [brand id]
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { marketingBrandPack, marketingPackZip } from "../src/pack";
import { PACK_BRANDS } from "../src/pack-brands";

const [out = "packs", only] = process.argv.slice(2);
for (const b of PACK_BRANDS.filter((x) => !only || x.id === only)) {
  const t0 = Date.now();
  const pack = await marketingBrandPack(b);
  for (const f of pack.files) {
    const p = path.join(out, b.id, f.path);
    mkdirSync(path.dirname(p), { recursive: true });
    writeFileSync(p, f.data);
  }
  const zip = marketingPackZip(pack);
  writeFileSync(path.join(out, `${b.id}.zip`), zip);
  const kinds = new Map<string, number>();
  for (const f of pack.files) kinds.set(path.extname(f.path), (kinds.get(
    path.extname(f.path)) ?? 0) + 1);
  console.log(`${b.id} (${b.kind}): ${pack.files.length} files, zip `
    + `${(zip.length / 1e6).toFixed(1)} MB, ${Date.now() - t0} ms`,
  Object.fromEntries(kinds));
}

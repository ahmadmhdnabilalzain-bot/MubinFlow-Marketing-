// The kit: one folder, a manifest of every file, its size, its hash and
// the checks it passed. Nothing is written unless every check passes.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { type Check, clearSpaceCheck, contrastCheck } from "./checks";
import { colourFile, tokens, tokensCss, typeFile } from "./data";
import { FONT_DIR, fontRecord } from "./fonts";
import { guideHtml } from "./guide";
import { type Made, iconFiles, logoFiles, sizeChecks } from "./kit-files";
import { type Lockup, layout, lockupNames } from "./lockups";
import { lockupSvg } from "./svg";
import { KitRefused, refuseIfBroken } from "./refs";
import { type Identity, isDrawn, parseIdentity } from "./types";

export type Kit = { identity: Identity; files: Made[]; checks: Check[];
  kitChecks: Check[]; manifest: string };

const json = (v: unknown) => JSON.stringify(v, null, 2) + "\n";
const text = (path: string, s: string): Made =>
  ({ path, bytes: Buffer.from(s), checks: [] });

function dataFiles(id: Identity, lockups: Lockup[]): Made[] {
  const fonts = new Set<string>();
  const add = (f?: string) => { if (f) fonts.add(f); };
  for (const t of [id.type?.latin, id.type?.arabic]) {
    add(t?.heading); add(t?.body);
  }
  for (const w of [id.wordmark.latin, id.wordmark.arabic]) {
    if (w && !isDrawn(w)) add(w.font);
  }
  const recs = [...fonts].map(fontRecord);
  const out = [text("colours.json", json(colourFile(id))),
    text("type.json", json(typeFile(id))),
    text("tokens.json", json(tokens(id))),
    text("tokens.css", tokensCss(id)),
    text("licences/fonts.json", json({ readOn: "2026-12-07",
      fonts: recs.map((r) => ({ id: r.id, family: r.family,
        file: r.file, version: r.version, source: r.source,
        licence: r.licence })) })),
    text("guide.html", guideHtml(id, lockups))];
  for (const r of recs) {
    out.push({ path: `licences/${r.licence.text}`, checks: [],
      bytes: readFileSync(join(FONT_DIR, r.licence.text)) });
  }
  return out;
}

// The cheap checks first: a refused brand is not rendered.
function earlyChecks(id: Identity): Check[] {
  const lks = lockupNames(id).map((n) => layout(id, n));
  return [contrastCheck(id), ...sizeChecks(id, lks),
    ...lks.map((l) => clearSpaceCheck(id, l, lockupSvg(id, l, "colour")))];
}

export function manifestOf(id: Identity, files: Made[],
  kitChecks: Check[], extra: Record<string, unknown> = {}): string {
  return json({ brand: id.name, readOn: "2026-12-07",
    files: files.map((f) => ({ path: f.path, bytes: f.bytes.length,
      sha256: createHash("sha256").update(f.bytes).digest("hex"),
      checks: f.checks.map((c) => c.name),
      ...(f.master ? { sizeMaster: f.master } : {}) })),
    sizeMasters: (id.masters ?? []).map((m) => ({ id: m.id,
      maxPx: m.maxPx })),
    kitChecks: kitChecks.map((c) => ({ name: c.name, ok: c.ok,
      detail: c.detail })), ...extra });
}

export function buildKit(raw: unknown): Kit {
  const id = parseIdentity(raw);
  refuseIfBroken(id);
  const early = earlyChecks(id).filter((c) => !c.ok);
  if (early.length) throw new KitRefused(early.flatMap((c) =>
    c.detail.map((d) => `${c.name}: ${d}`)));
  const { lockups, files } = logoFiles(id);
  files.push(...iconFiles(id));
  const kitChecks = [contrastCheck(id), ...sizeChecks(id, lockups)];
  const checks: Check[] = [...kitChecks, ...files.flatMap((f) => f.checks)];
  const failed = checks.filter((c) => !c.ok);
  if (failed.length) {
    throw new KitRefused(failed.flatMap((c) =>
      c.detail.map((d) => `${c.name}: ${d}`)));
  }
  files.push(...dataFiles(id, lockups));
  const manifest = manifestOf(id, files, kitChecks);
  return { identity: id, files, checks, kitChecks, manifest };
}

export function writeKit(kit: Kit, dir: string): void {
  for (const f of kit.files) {
    const p = join(dir, f.path);
    mkdirSync(dirname(p), { recursive: true });
    writeFileSync(p, f.bytes);
  }
  writeFileSync(join(dir, "manifest.json"), kit.manifest);
}

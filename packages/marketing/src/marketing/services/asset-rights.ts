// Where the licence line of an asset comes from (rival rows WU-6): the
// asset's record, never a caller's free text. A made asset points at the
// vendor's terms page held in org/asset-rights.json; a client's own
// file says it is the client's; one of our fonts reads its licence name
// and copyright line from the licence file kept beside it. An asset
// with no record, or a record that gives no line, is named, and the
// delivery is refused. Nothing here claims what a licence allows.
import { MarketingAssetRecord } from "@payroll/contract";
import { marketingOk, marketingRefuse, type MarketingStoreOps }
  from "../ports";
import {
  changedProblem, derivedLine, parentProblem, recordOf, sha256Of,
} from "./asset-derived";
import { marketingAssetPaths, type ZipLicenceLine } from "./zip-reports";
import type { ZipEntry } from "./zip-write";

/** The vendor's terms page for a route, and the line of a client's file
 * (both from org/asset-rights.json). */
export type AssetRightsConfig = {
  routes: Record<string, { vendor: string; termsUrl: string }>;
  clientSupplied: { licence: string; holder: string };
};

/** What the reader needs: the config, and the text of a font's licence
 * file (null when we hold none). */
export type AssetRightsContext = { config: AssetRightsConfig;
  fontText: (font: string) => string | null };

type Ops = Pick<MarketingStoreOps, "get" | "list" | "create">;

/** Records an upload of the client as its bytes are written to the
 * order's folder: client-supplied, under `uploads/<name>`, with its
 * hash. Once for the same bytes; a corrected file gets its own. */
export async function marketingRecordUpload(s: Ops, i: { client: string;
  jobNumber: string; name: string; bytes: Uint8Array; at: string }) {
  const path = `uploads/${i.name}`;
  const had = await s.list(i.client, "asset-record", (x) =>
    x.jobNumber === i.jobNumber && x.path === path
    && x.sha256 === sha256Of(i.bytes));
  if (had.ok && had.records.length) return marketingOk();
  const r = MarketingAssetRecord.safeParse({ client: i.client,
    jobNumber: i.jobNumber, path, origin: "client-supplied",
    upload: path, by: i.client, sha256: sha256Of(i.bytes), at: i.at });
  if (!r.success) {
    return marketingRefuse("bad-asset-record",
      r.error.issues.map((x) => x.message).join("; "));
  }
  const made = await s.create(i.client, "asset-record", r.data);
  return made.ok ? marketingOk() : made;
}

/** A client's file is one the signed intake lists, or one recorded at
 * upload with the very same bytes. */
async function isUpload(s: Ops, rec: MarketingAssetRecord) {
  const kept = await s.get(rec.client, "intake", rec.client);
  if (kept.ok && kept.record.files.some((f) => f.ref === rec.upload)) {
    return true;
  }
  const up = await s.list(rec.client, "asset-record", (x) =>
    x.jobNumber === rec.jobNumber && x.path === rec.upload
    && x.origin === "client-supplied");
  return up.ok && rec.sha256 !== undefined
    && up.records.some((x) => x.record.sha256 === rec.sha256);
}

/** Records one asset of a site. Written once; a record that does not
 * say what its origin needs is refused. A client's file must be one of
 * the client's own uploads; a derived file needs its recorded,
 * unchanged parent. */
export async function marketingRecordAsset(s: Ops,
  rec: MarketingAssetRecord) {
  const r = MarketingAssetRecord.safeParse(rec);
  if (!r.success) {
    return marketingRefuse("bad-asset-record",
      r.error.issues.map((i) => i.message).join("; "));
  }
  if (rec.origin === "client-supplied" && !await isUpload(s, rec)) {
    return marketingRefuse("no-upload", `${rec.upload} is not a file `
      + "this client gave us");
  }
  if (rec.origin === "derived") {
    const why = await parentProblem(s, rec);
    if (why) return marketingRefuse("bad-parent", why);
  }
  const made = await s.create(rec.client, "asset-record", r.data);
  return made.ok ? marketingOk() : made;
}

const OFL = /SIL OPEN FONT LICEN[CS]E[^\n]*?(?:Version\s*(\d+(?:\.\d+)?))?/i;

function fontLine(font: string, path: string, text: string | null):
  ZipLicenceLine | string {
  if (text === null) return `font ${font} has no licence file`;
  const m = OFL.exec(text);
  const copy = text.split("\n").map((l) => l.trim())
    .find((l) => /^copyright/i.test(l));
  if (!m || !copy) return `the licence file of font ${font} names no `
    + "licence or no copyright line";
  const v = /Version\s*(\d+(?:\.\d+)?)/i.exec(text)?.[1];
  return { path, licence: `SIL Open Font Licence${v ? ` ${v}` : ""} `
    + `(the text is the file ${font}-OFL.txt)`, holder: copy.slice(0, 160) };
}

function lineOf(r: MarketingAssetRecord, ctx: AssetRightsContext):
  ZipLicenceLine | string {
  if (r.origin === "derived") return "derived without its parent";
  if (r.origin === "code-made") {
    return { path: r.path, licence: `Drawn by our code (${r.step}); no `
      + "outside picture or model", holder: "made for this job" };
  }
  if (r.origin === "agency-capture") {
    return { path: r.path, licence: `Screen capture by the agency from ${
      r.source} on ${r.capturedOn}; allowed by ${r.allowedBy}`,
    holder: "the client, whose product it shows" };
  }
  if (r.origin === "our-font") {
    return fontLine(r.font ?? "", r.path, ctx.fontText(r.font ?? ""));
  }
  if (r.origin === "client-supplied") {
    const c = ctx.config.clientSupplied;
    return { path: r.path, licence: `${c.licence} (upload ${r.upload})`,
      holder: `${c.holder} (placed by ${r.by})` };
  }
  const route = ctx.config.routes[r.route ?? ""];
  if (!route) return `route ${r.route} has no terms page in the config`;
  return { path: r.path, licence: `Made with ${r.model} through `
    + `${route.vendor}; that vendor's terms: ${route.termsUrl}`,
  holder: `as the terms at ${route.termsUrl} state` };
}

/** The OFL asks that its text travel with the font: one copy of the
 * licence file beside each font that ships (once for a font used in
 * several files of one folder). */
function licenceText(r: MarketingAssetRecord, ctx: AssetRightsContext,
  out: Map<string, ZipEntry>) {
  const text = ctx.fontText(r.font ?? "");
  if (text === null) return;
  const dir = r.path.includes("/")
    ? r.path.slice(0, r.path.lastIndexOf("/") + 1) : "";
  const p = `${dir}${r.font}-OFL.txt`;
  if (!out.has(p)) out.set(p, { path: p, bytes: Buffer.from(text, "utf8") });
}

/** The licence line of every asset in the site, from its record; the
 * licence text of every font that ships; and the problems: an asset
 * with no record, a record with no line. */
export async function marketingAssetLines(s: Ops, client: string,
  job: string, files: readonly ZipEntry[], ctx: AssetRightsContext):
  Promise<{ lines: ZipLicenceLine[]; problems: string[];
    texts: ZipEntry[]; fonts: string[] }> {
  const got = await s.list(client, "asset-record",
    (x) => x.jobNumber === job);
  if (!got.ok) return { lines: [], problems: [got.message], texts: [],
    fonts: [] };
  const all = got.records.map((x) => x.record);
  const lines: ZipLicenceLine[] = [];
  const problems: string[] = [];
  const texts = new Map<string, ZipEntry>();
  const fonts: string[] = [];
  for (const p of marketingAssetPaths(files)) {
    const f = files.find((x) => x.path === p);
    const rec = recordOf(all, p, f && sha256Of(f.bytes));
    if (!rec) { problems.push(`${p}: no asset record`); continue; }
    const changed = changedProblem(rec, files);
    if (changed) { problems.push(`${p}: ${changed}`); continue; }
    const l = derivedLine(rec, all, (r) => lineOf(r, ctx));
    if (typeof l === "string") problems.push(`${p}: ${l}`);
    else lines.push(l);
    if (rec.origin === "our-font") {
      fonts.push(p);
      licenceText(rec, ctx, texts);
    }
  }
  return { lines, problems, texts: [...texts.values()], fonts };
}

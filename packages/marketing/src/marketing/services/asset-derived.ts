// A file we made from another asset (an icon cut from a picture): its
// rights follow its parent's. A parent that is missing, unrecorded or
// changed since, or an asset that changed since its own record, is
// refused by name. Never a blanket allow.
import { createHash } from "node:crypto";
import { marketingAssetKey, type MarketingAssetRecord }
  from "@payroll/contract";
import type { MarketingStoreOps } from "../ports";
import type { ZipLicenceLine } from "./zip-reports";
import type { ZipEntry } from "./zip-write";

export const sha256Of = (b: Uint8Array): string =>
  createHash("sha256").update(b).digest("hex");

/** Why a record's parent does not stand, or null. */
function against(r: MarketingAssetRecord,
  parent: MarketingAssetRecord | undefined): string | null {
  if (!parent) return `its parent ${r.parent} has no asset record`;
  return parent.sha256 === r.parentSha256 ? null
    : `its parent ${r.parent} changed since it was made from it`;
}

export async function parentProblem(s: Pick<MarketingStoreOps, "list">,
  r: MarketingAssetRecord): Promise<string | null> {
  const got = await s.list(r.client, "asset-record", (x) =>
    x.jobNumber === r.jobNumber && x.path === r.parent);
  return against(r, got.ok ? got.records[0]?.record : undefined);
}

/** The bytes that ship are the bytes the record was made of. */
export function changedProblem(r: MarketingAssetRecord,
  files: readonly ZipEntry[]): string | null {
  const f = files.find((x) => x.path === r.path);
  return !f || r.sha256 === undefined || sha256Of(f.bytes) === r.sha256
    ? null : "changed since its asset record was made";
}

type LineOf = (r: MarketingAssetRecord) => ZipLicenceLine | string;

/** The licence line of a record; a derived file takes its parent's. */
export function derivedLine(r: MarketingAssetRecord,
  by: ReadonlyMap<string, MarketingAssetRecord>, lineOf: LineOf,
  depth = 0): ZipLicenceLine | string {
  if (r.origin !== "derived") return lineOf(r);
  const parent = by.get(marketingAssetKey({ jobNumber: r.jobNumber,
    path: r.parent ?? "" }));
  const why = against(r, parent);
  if (why) return why;
  if (depth > 3) return "its chain of parents is too long to follow";
  const up = derivedLine(parent!, by, lineOf, depth + 1);
  if (typeof up === "string") return up;
  return { path: r.path, licence: `Made by us from ${r.parent} `
    + `(${r.step}); ${up.licence}`, holder: up.holder };
}

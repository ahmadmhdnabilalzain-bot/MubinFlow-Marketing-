/** Size limits for one scene. Numbers are per scene, not per file. */
export interface Budget {
  /** Total triangles across all draws. */
  triangles: number;
  /** Mesh primitives, each one draw call (before instancing). */
  drawCalls: number;
  /** Decoded GPU texture memory in bytes. */
  textureBytes: number;
  /** Size of the .glb on disk in bytes. */
  fileBytes: number;
}

export type Tier = "desktop" | "phone";

export const BUDGETS: Record<Tier, Budget> = {
  desktop: {
    triangles: 150_000, drawCalls: 60,
    textureBytes: 64 * 1024 * 1024, fileBytes: 3 * 1024 * 1024,
  },
  phone: {
    triangles: 50_000, drawCalls: 30,
    textureBytes: 24 * 1024 * 1024, fileBytes: 1.2 * 1024 * 1024,
  },
};

export interface Measure {
  triangles: number;
  drawCalls: number;
  textureBytes: number;
  fileBytes: number;
}

export interface BudgetLine {
  key: keyof Budget;
  used: number;
  limit: number;
  ok: boolean;
}

export interface Report {
  name: string;
  tier: Tier;
  measure: Measure;
  lines: BudgetLine[];
  ok: boolean;
  steps: string[];
  licences: LicenceRecord[];
}

export type Compression = "draco" | "meshopt" | "none";
export type TextureCodec = "webp" | "ktx2" | "none";

export interface LicenceRecord {
  source: "polyhaven" | "ambientcg" | "procedural" | "npm";
  id: string;
  licence: "CC0-1.0" | "MIT" | "OFL-1.1";
  url: string;
  file: string;
}

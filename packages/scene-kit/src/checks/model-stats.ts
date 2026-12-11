// What the model check needs to know about a 3D file. A glTF reader
// (gltf.ts) fills it; a Blender scene fills it from a JSON summary
// written by scene_stats.py.
export interface TextureStat {
  name: string;
  width: number;
  height: number;
  bytes: number;
}

export interface MeshStat {
  name: string;
  triangles: number;
  /** Edges used by one face only (open holes), or null if unknown. */
  openEdges: number | null;
  /** Edges shared by three or more faces, or null if unknown. */
  overSharedEdges: number | null;
  /** Triangles whose normal points against the mesh's own winding. */
  flippedNormals: number | null;
  /** Object scale as stored; (1,1,1) once applied. */
  scale: [number, number, number];
}

export interface ModelStats {
  source: "gltf" | "blender";
  fileBytes: number;
  meshes: MeshStat[];
  textures: TextureStat[];
  /** Materials that name a texture file that is not in the file. */
  missingTextures: string[];
}

export interface ModelBudget {
  maxTriangles: number;
  maxFileBytes: number;
  maxTextureSide: number;
  maxTextureBytes: number;
}

/** Web hero model: light enough to defer-load on a phone. */
export const WEB_BUDGET: ModelBudget = {
  maxTriangles: 150_000,
  maxFileBytes: 3 * 1024 * 1024,
  maxTextureSide: 2048,
  maxTextureBytes: 1024 * 1024,
};

/** A still or film render: file size matters less. */
export const RENDER_BUDGET: ModelBudget = {
  maxTriangles: 2_000_000,
  maxFileBytes: 200 * 1024 * 1024,
  maxTextureSide: 4096,
  maxTextureBytes: 32 * 1024 * 1024,
};

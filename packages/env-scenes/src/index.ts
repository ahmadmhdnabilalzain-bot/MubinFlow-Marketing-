export type * from "./types";
export { FAMILY_IDS, TIME_IDS, RIG_IDS, FINISH_IDS } from "./types";
export { RIGS, applyRig, lightingFor } from "./rigs";
export { FINISHES, finishMaterial, finishOf, reflective } from "./finishes";
export { lightingAt, hourOf, TIME_HOURS, isNight } from "./time";
export { cameraAt, pathPoint, mirror, type PathSpec, type Vec3 }
  from "./path";
export { PHONE_PIXELS, PHONE_TRIANGLES, budgetSize, detailFor }
  from "./budget";
export { buildEnvironment, envNormalise, familyIds } from "./scene";
export { terrainHeight } from "./terrain";
export { duneHeight } from "./dunes";
export { envRenderer, type EnvRenderer } from "./render";
export { stillFallbackSvg } from "./fallback";
export { WEB_BLOCKS } from "./web-blocks";
export { CATALOGUE, families as catalogueFamilies, pick as pickScenes,
  type CatalogueEntry } from "./catalogue";

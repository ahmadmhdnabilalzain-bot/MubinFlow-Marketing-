import { marketingSchemaFor } from "@payroll/contract";
import type { Adaptation } from "./walkthrough-kit";

/** Fails loudly when a path is not a key of the schema's own shape. */
function assertKey(id: string, path: readonly string[]): void {
  let node: any = marketingSchemaFor(id);
  for (const key of ["body", ...path]) {
    node = node?.shape?.[key];
    if (!node) throw new Error(`${id}: the schema has no key ${key}`);
  }
}

/**
 * At level 1 the reply rules (the standing release for replies) do not
 * exist, so community rules cannot let the machine send alone. The
 * fixture is a level-2 client's document: its send-alone list is
 * emptied. Without this the walk is refused at the release (`schema`).
 */
export const LEVEL_1_ADAPTATIONS: readonly Adaptation[] = [{
  artifact: "community-rules",
  reason: "at level 1 the community rules list no class sent alone",
  apply(body) {
    assertKey("community-rules", ["machineBoundaries", "sendAlone"]);
    const bounds = body["machineBoundaries"];
    if (!bounds || !Array.isArray(bounds["sendAlone"])) {
      throw new Error("community-rules: the fixture has no sendAlone list");
    }
    return { ...body, machineBoundaries: { ...bounds, sendAlone: [] } };
  },
}];

// Every web-b block, one list (R1). Sorted by id so the catalogue the
// generator writes does not move when a file is reordered.
import type { WebBlockDescriptor } from "../web-blocks";
import { WEB_B_A } from "./catalogue-a";
import { WEB_B_B } from "./catalogue-b";

export const WEB_B_BLOCKS: WebBlockDescriptor[] = [...WEB_B_A, ...WEB_B_B]
  .sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

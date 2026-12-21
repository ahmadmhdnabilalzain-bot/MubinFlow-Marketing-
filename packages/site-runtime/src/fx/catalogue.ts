// Every fx block, one list (W-CAPC-WIRE). Sorted by id so the catalogue
// the generator writes does not move when a file is reordered.
import type { WebBlockDescriptor } from "../web-blocks";
import { FX_A } from "./catalogue-a";
import { FX_B } from "./catalogue-b";

export const FX_BLOCKS: WebBlockDescriptor[] = [...FX_A, ...FX_B]
  .sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

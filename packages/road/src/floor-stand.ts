// The stand-in for the floor's judge (LEDGER 4ss): a design piece is
// put to the client only beside a passing verdict of the whole
// reference list. The road scripts the judge as it scripts every other
// seat; the gate itself is the product's and is shown to refuse first.
import { marketingVisualKindOf } from "@payroll/contract";
import { passVisual } from "../../marketing/tests/marketing/floor-kit";
import type { World } from "./world";

type Piece = { artifact: string; version: number; key?: string };

/** Files a passing verdict of the piece, if its artifact is judged. */
export async function standInFloor(w: World, client: string, p: Piece) {
  const kind = marketingVisualKindOf(p.artifact);
  if (kind === null) return false;
  const filed = await passVisual({ store: w.ports.store,
    now: () => w.time.iso() }, client, kind, p.key ?? p.artifact,
  String(p.version));
  if (!filed.ok && filed.code !== "exists") throw new Error(filed.message);
  return true;
}

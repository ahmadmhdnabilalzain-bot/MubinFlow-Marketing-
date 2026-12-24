// The script of a built page: reads the data and files laid beside it.
import { mountWalkIn, type WalkInView } from "./mount";
import { parseWalkIn } from "./spec";

declare global {
  interface Window {
    WALK_IN?: { spec: unknown; model: string;
      pictures: Record<string, string> };
    walkIn?: WalkInView;
  }
}

const bytes = (b64: string): ArrayBuffer =>
  Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)).buffer;

const data = window.WALK_IN;
if (!data) throw new Error("walk-in: assets.js did not load");
void mountWalkIn(parseWalkIn(data.spec),
  { glb: bytes(data.model), pictures: data.pictures })
  .then((view) => { window.walkIn = view; });

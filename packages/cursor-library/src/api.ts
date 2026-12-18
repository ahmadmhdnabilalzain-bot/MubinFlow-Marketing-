// The by-id entry points. They pull in the whole registry, so the
// exported snippets (one cursor each) use the def-based functions in
// schema.ts and runtime.ts instead.
import { marketingCursorById } from "./cursors";
import { marketingCursorSchemaFor } from "./schema";
import { marketingMountCursorDef, type MarketingCursorMounted,
  type MarketingCursorMountOptions } from "./runtime";
import type { MarketingCursorDef, MarketingCursorSchema } from "./types";

export function marketingCursorSchema(
  def: MarketingCursorDef | string): MarketingCursorSchema {
  return marketingCursorSchemaFor(typeof def === "string"
    ? marketingCursorById(def) : def);
}

export function marketingMountCursor(stage: HTMLElement, id: string,
  opts: MarketingCursorMountOptions = {}): MarketingCursorMounted {
  return marketingMountCursorDef(stage, marketingCursorById(id), opts);
}

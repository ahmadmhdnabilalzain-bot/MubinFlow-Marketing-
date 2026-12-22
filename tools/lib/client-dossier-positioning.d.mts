import type { MarketingDossierFact }
  from "../../packages/contract/src/index.ts";

type Records = { get<T>(c: string, k: string): Promise<T | undefined>;
  put(c: string, k: string, v: unknown): Promise<void> };
type Part = "buyer" | "today" | "cost" | "difference" | "proof" | "notYet";
export type PositioningLine = { say: string; source: string };
export type OrderPositioning = {
  buyer: { who: string; say: string; decides: string; wants: string;
    source: string };
  today: PositioningLine[]; cost: PositioningLine[];
  difference: PositioningLine[]; proof: PositioningLine[];
  notYet: PositioningLine[] };
export const OURS: string;
export function positioningForOrder(records: Records, client: string,
  o?: { filed?: unknown; product?: string | undefined;
    about?: string | undefined;
    older?: ((client: string) => Promise<unknown[]>) | undefined;
    draft?: (i: { missing: string[]; facts: MarketingDossierFact[] })
      => Promise<unknown> }):
Promise<{ positioning: OrderPositioning | undefined;
  from: Partial<Record<Part, "filed" | "asked" | "ours">>;
  missing: string[] }>;

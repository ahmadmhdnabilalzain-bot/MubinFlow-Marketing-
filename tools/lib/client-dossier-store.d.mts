import type {
  MarketingDossierNewFact,
} from "../../packages/contract/src/index.ts";

export function chatsOf(store: unknown, client: string):
Promise<{ service: string; chat: unknown }[]>;
export function productOfOrder(store: unknown, client: string,
  order: string): Promise<string | undefined>;
export function storeOlder(store: unknown):
(client: string) => Promise<MarketingDossierNewFact[]>;
export function fileOldUploads(o: { store: unknown; records: unknown;
  client: string;
  read(client: string, ref: string): Promise<Uint8Array | null>;
  text(bytes: Uint8Array, name: string): Promise<string | null>;
  ask: unknown }): Promise<void>;

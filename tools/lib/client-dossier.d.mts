import type {
  MarketingDossier, MarketingDossierFact, MarketingDossierNewFact,
} from "../../packages/contract/src/index.ts";

type Records = { get<T>(c: string, k: string): Promise<T | undefined>;
  put(c: string, k: string, v: unknown): Promise<void> };
export type ProfileAsk = { product?: string | undefined;
  task?: "write" | "design" | "build" | "talk"; room?: number;
  older?: (client: string) => Promise<(MarketingDossierNewFact
    & { at?: string })[]> };
export type ProfileBrief = { business?: string; mustNotSay?: string[];
  languages?: string[] };
export type ClientFact = { about: string; say: string; page?: string };
export const DOSSIER: string;
export function changeDossier(records: Records, client: string,
  fn: (d: MarketingDossier) => MarketingDossier | null):
Promise<MarketingDossier>;
export function dossierOfOrder(order: { client?: string },
  env?: Readonly<Record<string, string | undefined>>): MarketingDossier;
export function readDossier(records: Records, client: string,
  o?: Pick<ProfileAsk, "older">): Promise<MarketingDossier>;
export function remember(records: Records, client: string,
  facts: MarketingDossierNewFact[], at?: string):
Promise<MarketingDossierFact[]>;
export function giveFacts(records: Records, client: string,
  ask?: ProfileAsk): Promise<{ product: string | undefined;
  facts: MarketingDossierFact[]; left: string[]; block: string }>;
export function briefWithProfile<B extends ProfileBrief>(records: Records,
  client: string, brief: B, ask?: ProfileAsk): Promise<B
  & { clientFacts?: ClientFact[]; factsLeftOut?: string[];
  approvedBefore?: { kind: string; service: string; say: string }[] }>;

/** `records` with each approval also filed in `profile` (4zq). */
export function filingApprovals<R extends ServiceRecords>(records: R,
  profile: ServiceRecords): R;

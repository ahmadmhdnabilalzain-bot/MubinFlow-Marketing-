// People: a customer's record and what they consented to. Off in
// the first version: every call is refused with `not-connected`.
import type { MarketingMaterialPermission } from "@payroll/contract";
import type { z } from "zod";
import type { MarketingAnswer } from "./common";

/** Why People refused. */
export type MarketingPeopleCode =
  | "not-connected" | "invalid-input" | "not-found" | "client-mismatch";

// contract: missing
/** A customer of a client. */
export type MarketingCustomer = { id: string; displayData: string };
/** What a customer consented to: the contract's permission record. */
export type MarketingConsent =
  z.infer<typeof MarketingMaterialPermission>;

type R<T extends object> = Promise<MarketingAnswer<T, MarketingPeopleCode>>;

/** The customer record. */
export interface MarketingPeople {
  /** Reads a customer. */
  customer(client: string, id: string): R<{ customer: MarketingCustomer }>;
  /** Keeps a customer. */
  saveCustomer(client: string, customer: MarketingCustomer): R<object>;
  /** The consent a customer gave, if any. */
  consent(client: string, id: string): R<{ consent: MarketingConsent }>;
  /** Keeps a consent a customer gave. */
  saveConsent(client: string, id: string, consent: MarketingConsent):
  R<object>;
}

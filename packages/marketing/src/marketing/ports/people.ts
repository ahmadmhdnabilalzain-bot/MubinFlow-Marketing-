// People: a customer's record and what they consented to. Off in
// the first version: every call is refused with `not-connected`. The
// records are the contract's.
import type {
  MarketingCustomer, MarketingCustomerConsent,
} from "@payroll/contract";
import type { MarketingAnswer } from "./common";

/** Why People refused. */
export type MarketingPeopleCode =
  | "not-connected" | "invalid-input" | "not-found" | "client-mismatch";

type R<T extends object> = Promise<MarketingAnswer<T, MarketingPeopleCode>>;

/** The customer record. */
export interface MarketingPeople {
  /** Reads a customer. */
  customer(client: string, id: string): R<{ customer: MarketingCustomer }>;
  /** Keeps a customer. */
  saveCustomer(client: string, customer: MarketingCustomer): R<object>;
  /** The consent of one kind a customer gave, if any. */
  consent(client: string, id: string, kind: string):
  R<{ consent: MarketingCustomerConsent }>;
  /** Keeps a consent a customer gave. */
  saveConsent(client: string, consent: MarketingCustomerConsent):
  R<object>;
}

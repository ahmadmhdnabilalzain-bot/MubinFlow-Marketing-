// Notify: an inbox for each user of a client, and one for the
// operator. A person is told by an item with its kind and what it
// refers to. The item is the contract's record.
import type {
  MarketingInboxItem, MarketingInboxKind,
} from "@payroll/contract";
import type { MarketingAnswer } from "./common";

/** Who an item is for: a client's user, by role, or the operator. */
export type MarketingRecipient = MarketingInboxItem["to"];

/** Why Notify refused. */
export type MarketingNotifyCode =
  | "invalid-input" | "not-found" | "client-mismatch" | "store-failed";

type R<T extends object> = Promise<MarketingAnswer<T, MarketingNotifyCode>>;

/** Inboxes. */
export interface MarketingNotify {
  /** Puts an item in a person's inbox. With an idempotency key, a
   * second put with the same key creates nothing and answers the
   * existing item (`duplicate: true`). Without one, every put adds. */
  put(client: string, input: {
    to: MarketingRecipient; kind: MarketingInboxKind; refersTo: string[];
    idempotencyKey?: string;
  }): R<{ item: MarketingInboxItem; duplicate: boolean }>;
  /** A person's items, oldest first. */
  list(client: string, to: MarketingRecipient):
  R<{ items: MarketingInboxItem[] }>;
  /** Marks one item read. */
  markRead(client: string, to: MarketingRecipient, id: string):
  R<{ item: MarketingInboxItem }>;
}

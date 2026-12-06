// Notify: an inbox for each user of a client, and one for the
// operator. A person is told by an item with its kind and what it
// refers to.
import type { MarketingAnswer } from "./common";

/** Who an item is for: a client's user, or the operator. */
export type MarketingRecipient =
  | { kind: "user"; userId: string }
  | { kind: "operator" };

// contract: missing
/** One item in an inbox. */
export type MarketingInboxItem = {
  id: string;
  client: string;
  to: MarketingRecipient;
  kind: string;
  refersTo: string[];
  at: string;
  read: boolean;
};

/** Why Notify refused. */
export type MarketingNotifyCode =
  | "invalid-input" | "not-found" | "client-mismatch";

type R<T extends object> = Promise<MarketingAnswer<T, MarketingNotifyCode>>;

/** Inboxes. */
export interface MarketingNotify {
  /** Puts an item in a person's inbox. `kind` is a short slug. */
  put(client: string, input: {
    to: MarketingRecipient; kind: string; refersTo: string[];
  }): R<{ item: MarketingInboxItem }>;
  /** A person's items, oldest first. */
  list(client: string, to: MarketingRecipient):
  R<{ items: MarketingInboxItem[] }>;
  /** Marks one item read. */
  markRead(client: string, to: MarketingRecipient, id: string):
  R<{ item: MarketingInboxItem }>;
}

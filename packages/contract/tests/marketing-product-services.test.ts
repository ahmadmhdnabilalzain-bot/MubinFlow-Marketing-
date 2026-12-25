import { describe, expect, it } from "vitest";
import { MarketingInboxItem } from "../src/marketing-product-inbox";
import {
  MarketingPaymentEvent,
  MarketingProviderCharge,
} from "../src/marketing-product-payments";
import {
  MarketingCustomer,
  MarketingCustomerConsent,
} from "../src/marketing-product-people";
import {
  MARKETING_TRIGGER_EVENT_KINDS,
  MarketingCallbackEvent,
  MarketingCallbackKind,
  type MarketingTriggerEventKind,
} from "../src/marketing-product-callback";
import { MarketingStoredDocument } from "../src/marketing-product-stored";
import { MarketingOperatorSettingsRecord }
  from "../src/marketing-product-operator";
import { withPath } from "./marketing-fixture";
import { checkRecord, issuePath, product } from "./marketing-product-fixture";

describe("inbox item", () => {
  checkRecord("inbox-item", MarketingInboxItem, [
    ["a kind outside the list", "kind", "chat"],
    ["nothing referred to", "refersTo", []],
    ["a recipient of another kind", "to.kind", "agent", "to.kind"],
    ["a user with no role", "to.role", undefined],
    ["a user who is the operator", "to.role", "operator"],
    ["a free text field", "body", "Please look", ""],
    ["no time", "at", undefined],
    ["a read flag that is a word", "read", "no"],
  ]);
  it.each(["to-release", "to-approve", "to-read", "failure-notice"])(
    "accepts a %s for a client owner", (kind) => {
      expect(issuePath(MarketingInboxItem,
        withPath(product("inbox-item"), "kind", kind))).toBe(null);
    });
  it("accepts an advice for the operator and refuses one for a user", () => {
    const op = { ...product("inbox-item"), kind: "operator-advice",
      to: { kind: "operator" } };
    expect(issuePath(MarketingInboxItem, op)).toBe(null);
    const user = withPath(product("inbox-item"), "kind", "operator-advice");
    expect(issuePath(MarketingInboxItem, user)).toBe("to.kind");
  });
  it("refuses a request to approve sent to a client member", () => {
    const i = { ...product("inbox-item"), kind: "to-approve",
      to: { kind: "user", userId: "u2", role: "client-member" } };
    expect(issuePath(MarketingInboxItem, i)).toBe("to.role");
  });
  it("accepts a read item for a client member", () => {
    const i = { ...product("inbox-item"), kind: "to-read", read: true,
      to: { kind: "user", userId: "u2", role: "client-member" } };
    expect(issuePath(MarketingInboxItem, i)).toBe(null);
  });
});

describe("provider charge", () => {
  checkRecord("provider-charge", MarketingProviderCharge, [
    ["a state that is unknown", "state", "paid"],
    ["an amount that is a number", "amount", 1500],
    ["a refund above the charge", "refundedAmount", "1500.01"],
    ["no idempotency key", "idempotencyKey", undefined],
    ["a provider reference that is a card number", "providerRef",
      "4242424242424242"],
    ["a card number with spaces as the reference", "providerRef",
      "4242 4242 4242 4242"],
    ["a card number with dashes as the reference", "providerRef",
      "4242-4242-4242-4242"],
    ["a card number field", "cardNumber", "4242424242424242", ""],
    ["a number field", "number", "4242", ""],
    ["a pan field", "pan", "4242", ""],
    ["a cvv field", "cvv", "123", ""],
    ["an expiry field", "expiry", "12/29", ""],
    ["a card holder field", "cardholder", "A Person", ""],
  ]);
  it("accepts a refunded charge with its refund", () => {
    const c = { ...product("provider-charge"), state: "refunded",
      refundedAmount: "1500.00" };
    expect(issuePath(MarketingProviderCharge, c)).toBe(null);
  });
  it("accepts a reference with a few digits", () => {
    const c = withPath(product("provider-charge"), "providerRef",
      "pay_20261206_0001");
    expect(issuePath(MarketingProviderCharge, c)).toBe(null);
  });
});

describe("payment event", () => {
  checkRecord("payment-event", MarketingPaymentEvent, [
    ["a kind outside the list", "kind", "card.saved"],
    ["no event id", "id", undefined],
    ["no charge it concerns", "providerRef", undefined],
    ["an event not verified", "verified", false],
    ["an event with no verified mark", "verified", undefined],
    ["a card field", "card", "4242", ""],
    ["a charge reference that is a card number", "providerRef",
      "4242424242424242"],
  ]);
  it.each(["charge.succeeded", "charge.failed", "charge.refunded",
    "dispute.opened", "dispute.closed"])("accepts %s", (kind) => {
    expect(issuePath(MarketingPaymentEvent,
      withPath(product("payment-event"), "kind", kind))).toBe(null);
  });
});

describe("customer", () => {
  checkRecord("customer", MarketingCustomer, [
    ["a channel that is unknown", "reach.channel", "pigeon"],
    ["a name field without Data", "name", "A", ""],
    ["no address", "reach.addressData", undefined],
    ["an id with a capital", "id", "Cust"],
    ["no client", "client", undefined],
  ]);
});
describe("customer consent", () => {
  checkRecord("customer-consent", MarketingCustomerConsent, [
    ["a consent that is unknown", "consent", "everything"],
    ["a way that is unknown", "how", "nod"],
    ["no time it was given", "givenAt", undefined],
    ["a withdrawal before it was given", "withdrawnAt",
      "2026-12-05T09:00:00Z"],
    ["an evidence address", "evidence", "https://x.example/e.pdf"],
  ]);
  it("accepts a withdrawn consent", () => {
    const c = withPath(product("customer-consent"), "withdrawnAt",
      "2026-12-07T09:00:00Z");
    expect(issuePath(MarketingCustomerConsent, c)).toBe(null);
  });
});

describe("stored document", () => {
  checkRecord("stored-document", MarketingStoredDocument, [
    ["a body that its schema refuses", "body.partAWelcomeMessage", {},
      "body.partAWelcomeMessage.languages"],
    ["no body", "body", undefined],
    ["an envelope for another client", "envelope.client", "other-co",
      "envelope.client"],
    ["an artifact that does not exist", "envelope.artifact", "spell-book"],
    ["a body that belongs to another artifact", "envelope.artifact",
      "client-brief", "body.sectorWords"],
    ["a status that is unknown", "envelope.status", "lost"],
    ["a version of zero", "envelope.version", 0],
    ["a built-from with no version", "envelope.builtFrom.0.version",
      undefined],
  ]);
});

describe("callback event", () => {
  checkRecord("callback-event", MarketingCallbackEvent, [
    ["a signature not verified", "signatureVerified", false],
    ["no signature mark", "signatureVerified", undefined],
    ["a kind outside the list", "kind", "like"],
    ["a comment with no text", "textData", undefined],
    ["a text field without Data", "text", "hello", ""],
    ["an account field without Data", "account", "x", ""],
    ["a platform that does not exist", "platform", "myspace"],
    ["no time received", "receivedAt", undefined],
  ]);
  it.each(["deauthorisation", "data-deletion", "other"])(
    "accepts a %s with no text", (kind) => {
      const c = withPath(withPath(product("callback-event"), "kind", kind),
        "textData", undefined);
      expect(issuePath(MarketingCallbackEvent, c)).toBe(null);
    });
  it("accepts a message with its text", () => {
    const c = withPath(product("callback-event"), "kind", "message");
    expect(issuePath(MarketingCallbackEvent, c)).toBe(null);
  });
});

describe("operator settings record", () => {
  checkRecord("operator-settings-record", MarketingOperatorSettingsRecord, [
    ["a change by the client owner", "changedBy.role", "client-owner"],
    ["a change by a client member", "changedBy.role", "client-member"],
    ["no version", "version", undefined],
    ["a version of zero", "version", 0],
    ["a client on the record", "client", "sample-cafe", ""],
    ["a multiplier, which sets no price (4ml)", "settings.multiplier", 5,
      "settings"],
  ]);
});

describe("trigger event kinds", () => {
  const kinds = MARKETING_TRIGGER_EVENT_KINDS as readonly string[];
  it("has no duplicate", () => {
    expect(new Set(kinds).size).toBe(kinds.length);
  });
  it("holds every call-back kind", () => {
    for (const k of MarketingCallbackKind.options) {
      expect(kinds).toContain(k);
    }
  });
  it("adds the client request and the operator request", () => {
    expect(kinds).toContain("client-request");
    expect(kinds).toContain("operator-request");
    expect(kinds).toHaveLength(MarketingCallbackKind.options.length + 2);
  });
  it("does not hold a kind that is neither", () => {
    const allowed = [...MarketingCallbackKind.options, "client-request",
      "operator-request"];
    expect(kinds.every((k) => allowed.includes(k))).toBe(true);
    expect(kinds).not.toContain("like");
  });
  it("has a type that holds each kind", () => {
    const k: MarketingTriggerEventKind = "operator-request";
    expect(kinds).toContain(k);
  });
});

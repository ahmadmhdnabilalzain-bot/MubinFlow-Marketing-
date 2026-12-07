import { describe, expect, it } from "vitest";
import { MarketingOperatorSettings } from "../src/marketing-product-operator";
import {
  MarketingSignupAccount, MarketingSignupInvoice, MarketingSignupOrder,
  MarketingSignupPayment,
} from "../src/marketing-product-signup";
import { checkRecord, product } from "./marketing-product-fixture";

describe("sign-up order", () => {
  checkRecord("signup-order", MarketingSignupOrder, [
    ["a net that is not the sum of the lines", "netFils", 1],
    ["a gross that is not net plus VAT", "grossFils", 1],
    ["a state outside the list", "state", "refunded"],
    ["a line that is not unit times quantity", "lines.0.netFils", 1],
    ["no lines", "lines", []],
  ]);
});

describe("sign-up payment", () => {
  checkRecord("signup-payment", MarketingSignupPayment, [
    ["a kind outside the list", "kind", "refunded"],
    ["an amount that is not whole fils", "amountFils", 1.5],
  ]);
});

describe("sign-up invoice", () => {
  checkRecord("signup-invoice", MarketingSignupInvoice, [
    ["a currency other than AED", "currency", "USD"],
    ["a title outside the list", "title", "Receipt"],
  ]);
});

describe("sign-up account", () => {
  checkRecord("signup-account", MarketingSignupAccount, [
    ["a business name of one letter", "business", "A"],
  ]);
});

describe("the study fee setting", () => {
  const base = product("operator-settings");
  it("is absent by default and accepts an amount above zero", () => {
    expect(MarketingOperatorSettings.safeParse(base).success).toBe(true);
    const fee = (v: string) => MarketingOperatorSettings
      .safeParse({ ...base, studyFee: v }).success;
    expect(fee("250.00")).toBe(true);
    expect(fee("0.00")).toBe(false);
    expect(fee("250")).toBe(false);
  });
});

// The payment door reads the service order table (LEDGER 4lu, 5dq): no
// money for a website before a logo; the logo itself is never held.
import { marketingChatKey } from "@payroll/contract";
import { describe, expect, it } from "vitest";
import { checkoutHolds } from "../src/checkout-holds";

const store = (value?: string) => ({
  get: async (_c: string, kind: string, key: string) =>
    kind === "intake-chat" && value !== undefined
      && key === marketingChatKey("c", "website")
      ? { ok: true, record: { floor: {
        logoFiles: { value, said: 0 } } } }
      : { ok: false },
}) as never;
const order = (service: string) =>
  ({ id: "o1", service, createdAt: "2026-12-25T00:00:00Z" });
const ask = (value: string | undefined, service: string) =>
  checkoutHolds(store(value), undefined).readyToPay("c", order(service));

describe("the payment door and the order of services", () => {
  it("holds a website with no logo and says what it needs", async () => {
    const wait = await ask("none", "website");
    expect(wait).toMatchObject({ code: "order-waits" });
    expect(JSON.stringify(wait)).toMatch(/website needs your logo/);
  });
  it("lets the logo order through", async () => {
    expect(await ask(undefined, "logo-identity")).toBeUndefined();
  });
  it("opens the website once the client's logo is in hand", async () => {
    expect(await ask("the logo file is attached", "website"))
      .toBeUndefined();
  });
});

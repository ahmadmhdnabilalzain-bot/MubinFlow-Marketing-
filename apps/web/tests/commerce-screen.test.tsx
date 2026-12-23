// The client's list: what is not confirmed says to call and can be
// confirmed; a phone-only booking is not lost.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Bookings, Orders } from "../src/app/client/commerce/lists";
import { wordsFor } from "../src/app/client/commerce/words";

const say = wordsFor("en");
const booking = { id: "bk-1", token: "t", start: 0, end: 1800000,
  name: "Sample", contact: "0501112222", lang: "en" as const,
  status: "confirmed" as const };
const order = { id: "o1", lines: [{ productId: "cake", qty: 1,
  unitFils: 100 }], deliveryFils: 0, totalFils: 100, merchantRef: "x",
  payment: "on-delivery" as const, state: "awaiting-payment" as const,
  placedAt: "2026-12-01T00:00:00Z", buyer: { name: "B",
    phone: "+971501234567", emirate: "dubai" as const, address: "Villa 1" } };

describe("the client's list", () => {
  it("asks for a call until confirmed, then does not", () => {
    const open = renderToStaticMarkup(<Bookings list={[booking]} say={say}
      locale="en" />);
    expect(open).toContain("Call them to confirm");
    const done = renderToStaticMarkup(<Bookings say={say} locale="en"
      list={[{ ...booking, confirmedAt: "2026-12-01T00:00:00Z" }]} />);
    expect(done).not.toContain("Call them to confirm");
  });
  it("shows an order by its product's name", () => {
    const html = renderToStaticMarkup(<Orders list={[order]} say={say}
      locale="en" products={[{ id: "cake",
        name: { en: "Date cake", ar: "x" } }]} />);
    expect(html).toContain("Date cake");
    expect(html).toContain("Call them to confirm");
  });
});

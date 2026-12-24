import { describe, expect, it } from "vitest";
import { marketingOrderServe } from "../src/order-export";

describe("a fault of the tuner", () => {
  it("is told without the server's folders", async () => {
    const r = await marketingOrderServe({ client: "demo", job: "J1",
      preset: "beams", tokens: ["#000000", "#ffffff"] },
    new URLSearchParams({ atlas: "atlas-none.jpg" }), "/t");
    expect(r.status).toBe(500);
    expect(String(r.body)).not.toContain("/");
  });
});

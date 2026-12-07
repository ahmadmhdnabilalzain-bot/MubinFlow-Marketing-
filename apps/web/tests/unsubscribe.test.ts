import { afterEach, describe, expect, it } from "vitest";
import { marketingFixture } from "@payroll/marketing/marketing";
import { withdrawal } from "../src/server/unsubscribe";
import { prodKit } from "./prod-kit";
import type { HostKit } from "../src/server/kit";

const open: HostKit[] = [];
afterEach(async () => { while (open.length) await open.pop()!.close(); });

async function seed(k: HostKit, client: string, id: string) {
  const c = { ...marketingFixture("customer") as object, client, id };
  const s = await k.ports.people.saveCustomer(client, c as never);
  if (!s.ok) throw new Error(s.message);
  const g = await k.ports.people.saveConsent(client, { client,
    customer: id, consent: "marketing-email",
    givenAt: "2026-11-01T08:00:00Z", how: "form" } as never);
  if (!g.ok) throw new Error(g.message);
}

describe("the unsubscribe link", () => {
  it("looks without changing, withdraws once, and says so after",
    async () => {
      const { kit } = await prodKit();
      open.push(kit);
      await seed(kit, "demo-bakery", "cust-0001");
      expect(await withdrawal(kit, "cust-0001", false)).toBe("found");
      expect(await withdrawal(kit, "cust-0001", true)).toBe("done");
      expect(await withdrawal(kit, "cust-0001", true)).toBe("already");
      expect(await withdrawal(kit, "nobody-1", true)).toBe("unknown");
    });
  it("changes nothing when two clients hold the same id", async () => {
    const { kit } = await prodKit();
    open.push(kit);
    await seed(kit, "demo-bakery", "cust-0002");
    await seed(kit, "demo-florist", "cust-0002");
    expect(await withdrawal(kit, "cust-0002", true)).toBe("ambiguous");
  });
});

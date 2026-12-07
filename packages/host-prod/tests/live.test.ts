// A live proof, off unless MARKETING_HOST_LIVE=1 and MARKETING_PG_URL
// names a database (the lead runs it): two hosts on two pools of real
// connections race for one key 40 times, and X is called once each.
import { describe, expect, it } from "vitest";
import { connectPg } from "@payroll/marketing-host-pg";
import { CLIENT, consents, host, post, scriptedX } from "./kit";

const url = process.env.MARKETING_PG_URL;
const live = process.env.MARKETING_HOST_LIVE === "1" && !!url;

describe.skipIf(!live)("two worker processes on real connections", () => {
  it("each key acts once", async () => {
    const schema = `live_${Date.now()}`;
    const open = () => connectPg(url!, { max: 4, searchPath: schema });
    const boot = await connectPg(url!, { max: 2 });
    await boot.exec(`create schema ${schema}`);
    const [d1, d2] = [await open(), await open()];
    const x = scriptedX();
    const deps = { http: { x: x.http }, sleep: async () => {} };
    const a = await host(d1, deps);
    const b = await host(d2, { ...deps, migrate: false });
    const l: any = await a.ports.connector.link(a.capabilities.link,
      CLIENT, { platform: "x", wayIn: "operator-app", credential:
        "USER-token-1234", accountLabelData: "Bakery", consents });
    expect(l.ok).toBe(true);
    for (let i = 0; i < 40; i++) {
      const p = post(`5b0b5c58-0a1d-4c1e-8f3a-${String(i).padStart(12,
        "0")}`);
      const go = (h: typeof a) => h.ports.connector.publish(
        h.capabilities.worker, CLIENT, { idempotencyKey:
          `live-key-${i}-0001`, post: p as never });
      await Promise.all([go(a), go(b)]);
      await go(a);
    }
    expect(x.n.posts).toBe(40);
    await boot.exec(`drop schema ${schema} cascade`);
    await Promise.all([d1.close(), d2.close(), boot.close()]);
  });
});

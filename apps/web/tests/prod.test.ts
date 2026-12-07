import { afterEach, describe, expect, it } from "vitest";
import { MarketingSigner } from "@payroll/contract";
import { openProdKit } from "../src/server/host-prod";
import { readConfig } from "../src/server/config";
import { prodKit } from "./prod-kit";
import type { HostKit } from "../src/server/kit";

const open: HostKit[] = [];
afterEach(async () => { while (open.length) await open.pop()!.close(); });
const owner = (client: string) => ({ key: "o", client,
  signer: MarketingSigner.parse({ userId: "u-owner-1", name: "Noor",
    role: "client-owner" }) });

describe("the application on the production host", () => {
  it("is chosen by MARKETING_HOST=prod and a configuration file", () => {
    const env = { MARKETING_HOST: "prod",
      MARKETING_HOST_CONFIG: "/etc/host.json" };
    const c = readConfig(env);
    expect(c.ok && c.config.host).toEqual({ kind: "prod",
      file: "/etc/host.json" });
    expect(readConfig({ MARKETING_HOST: "prod" }).ok).toBe(false);
  });

  it("says plainly why a configuration cannot be opened", async () => {
    const r = await openProdKit("/nowhere/host.json");
    expect("error" in r && r.error).toContain("cannot be read");
  });

  it("gives the services over the host's ports and its report",
    async () => {
      const { kit } = await prodKit();
      open.push(kit);
      const by = Object.fromEntries(kit.prod!.report().parts
        .map((p) => [p.id, p.state]));
      expect(by["connector:meta"]).toBe("on");
      expect(by["connector:tiktok"]).toBe("off");
      expect(by.payments).toBe("on");
      expect(Object.keys(kit.services).sort()).toEqual(["changes",
        "intake", "queue", "setup", "switches"]);
    });

  it("opens a client for the walk only once it has a profile",
    async () => {
      const { kit } = await prodKit();
      open.push(kit);
      const who = owner("demo-bakery").signer;
      const early = await kit.prod!.openClient("demo-bakery", who);
      expect(early).toMatchObject({ ok: false, code: "no-profile" });
      const a = kit.signIn(owner("demo-bakery"));
      if (!a.ok) throw new Error(a.message);
      await kit.services.setup.saveBusiness({ session: a.session,
        client: "demo-bakery", names: { en: "Kestrel Bakery",
          ar: "مخبز الباشق" }, sector: "Bakery", languages: ["en"] });
      const now = await kit.prod!.openClient("demo-bakery", who);
      expect(now.ok).toBe(true);
    });

  it("signs a person in through the host's Identity, and out",
    async () => {
      const { kit } = await prodKit();
      open.push(kit);
      const s = kit.signIn(owner("demo-bakery"));
      if (!s.ok) throw new Error(s.message);
      const now = await kit.ports.identity.current(s.session);
      expect(now.ok && now.client).toBe("demo-bakery");
      kit.signOut(s.session);
      expect((await kit.ports.identity.current(s.session)).ok)
        .toBe(false);
    });

  it("keeps one client's set-up out of another's sight", async () => {
    const { kit } = await prodKit();
    open.push(kit);
    const a = kit.signIn(owner("demo-bakery"));
    if (!a.ok) throw new Error(a.message);
    const mine = await kit.services.setup.saveBusiness({
      session: a.session, client: "demo-bakery",
      names: { en: "Kestrel Bakery", ar: "مخبز الباشق" },
      sector: "Bakery", languages: ["en"] });
    expect(mine.ok).toBe(true);
    const theirs = await kit.services.setup.saveBusiness({
      session: a.session, client: "demo-florist",
      names: { en: "Other", ar: "آخر" }, sector: "Florist",
      languages: ["en"] });
    expect(theirs.ok).toBe(false);
  });
});

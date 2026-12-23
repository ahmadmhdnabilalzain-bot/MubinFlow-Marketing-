// A refresh token is spent once however many ask at the same moment,
// and an ad write whose answer could not be read is not sent again.
import { describe, expect, it } from "vitest";
import { marketingMintCapabilities } from
  "../../marketing/src/marketing/ports/capability";
import { at, CLIENT, json, link, me, rig } from "./kit";

async function build() {
  const spent: string[] = [];
  const minted = marketingMintCapabilities({}, ["platform-app"]);
  if (!minted.ok) throw new Error("mint");
  const app = { holder: "operator", idRef: "", secretRef: "",
    adapter: minted.capabilities.adapter };
  const r = rig([me, at("POST", "/login/oauth2/access_token", (_u, q) => {
    const sent = new URLSearchParams(new TextDecoder().decode(q.body))
      .get("refresh_token")!;
    if (spent.includes(sent)) return json(400, { error: "invalid_grant" });
    spent.push(sent);
    return json(200, { access_token: `ACC-${spent.length}-xxxxxxxx`,
      refresh_token: `REF-${spent.length}-yyyyyyyy`, expires_in: 3600 });
  })], () => ({ app }));
  const seal = async (v: string) => ((await r.host.ports.secrets.seal(
    "operator", { purpose: "platform-app", value: v })) as any).ref;
  app.idRef = await seal("app-id-4242");
  app.secretRef = await seal("app-secret-4242");
  await link(r, { refreshToken: r.refresh, expiresIn: 30 });
  const state = async () => ((await r.host.ports.store.get(CLIENT,
    "connection", "snapchat")) as any).record.state;
  const c = r.connector as any;
  const calls = () => r.seen.filter((q) =>
    q.url.includes("/oauth2/access_token")).length;
  return { r, c, spent, state, calls };
}

describe("a token two ask to renew at once", () => {
  it("is spent once by a refresh and a read", async () => {
    const x = await build();
    const [a, b] = await Promise.all([
      x.c.accountState(CLIENT, "snapchat"),
      x.c.refresh(x.r.host.capabilities.link, CLIENT, "snapchat")]);
    expect([a.ok, b.ok]).toEqual([true, true]);
    expect(x.spent).toHaveLength(1);
    expect(await x.state()).toBe("linked");
  });
  it("is spent once by the spend reader and a read", async () => {
    const x = await build();
    await Promise.all([x.c.accountState(CLIENT, "snapchat"),
      x.c.readSpend(CLIENT, { platform: "snapchat", from: "2026-11-01",
        to: "2026-11-02", account: "7d0a0000-0000-4000-8000-000000000001" })]);
    expect(x.calls()).toBe(1);
  });
});

// A refresh token Snapchat no longer accepts is a lapsed link.
import { describe, expect, it } from "vitest";
import { marketingMintCapabilities } from
  "../../marketing/src/marketing/ports/capability";
import { at, CLIENT, json, link, me, rig } from "./kit";

describe("a refused refresh token", () => {
  it("is token-lapsed, not a passing platform error", async () => {
    const minted: any = marketingMintCapabilities({}, ["platform-app"]);
    const app = { holder: "operator", idRef: "", secretRef: "",
      adapter: minted.capabilities.adapter };
    const r = rig([me, at("POST", "/login/oauth2/access_token", () =>
      json(400, { error: "invalid_grant",
        error_description: "Refresh token revoked" }))], () => ({ app }));
    const seal = async (v: string) => ((await r.host.ports.secrets.seal(
      "operator", { purpose: "platform-app", value: v })) as any).ref;
    app.idRef = await seal("app-id-4242");
    app.secretRef = await seal("s3cret-value-4242");
    await link(r, { refreshToken: r.refresh, expiresIn: 30 });
    expect(await r.connector.accountState(CLIENT, "snapchat"))
      .toMatchObject({ ok: false, code: "token-lapsed" });
  });
});

// A refresh token Snapchat no longer accepts is a lapsed link.
import { describe, expect, it } from "vitest";
import { marketingMintCapabilities } from
  "../../marketing/src/marketing/ports/capability";
import { at, CLIENT, json, link, me, rig } from "./kit";

async function refused(status: number, error: string) {
    const minted: any = marketingMintCapabilities({}, ["platform-app"]);
    const app = { holder: "operator", idRef: "", secretRef: "",
      adapter: minted.capabilities.adapter };
    const r = rig([me, at("POST", "/login/oauth2/access_token", () =>
      json(status, { error,
        error_description: "Refresh token refused" }))], () => ({ app }));
    const seal = async (v: string) => ((await r.host.ports.secrets.seal(
      "operator", { purpose: "platform-app", value: v })) as any).ref;
    app.idRef = await seal("app-id-4242");
    app.secretRef = await seal("s3cret-value-4242");
    await link(r, { refreshToken: r.refresh, expiresIn: 30 });
    return r.connector.accountState(CLIENT, "snapchat");
}

describe("a refused refresh token", () => {
  it("is token-lapsed, not a passing platform error", async () => {
    expect(await refused(400, "invalid_grant"))
      .toMatchObject({ ok: false, code: "token-lapsed" });
  });
  it.each([401, 400])("is not, when our application is refused (%i)",
    async (status) => {
      expect(await refused(status, "invalid_client"))
        .toMatchObject({ ok: false, code: "platform-error" });
    });
});

// Only X refusing the refresh token lapses a link; a network fault or
// a server error does not.
import { describe, expect, it } from "vitest";
import { marketingMintCapabilities } from
  "../../marketing/src/marketing/ports/capability";
import { at, CLIENT, healthy, json, link, rig } from "./kit";

async function refreshing(answer: () => ReturnType<typeof json>) {
  const minted: any = marketingMintCapabilities({}, ["platform-app"]);
  const app = { holder: "operator", idRef: "", secretRef: "",
    adapter: minted.capabilities.adapter };
  const r = rig([...healthy(), at("POST", "2/oauth2/token", answer)],
    () => ({ app }));
  const seal = async (v: string) => ((await r.host.ports.secrets.seal(
    "operator", { purpose: "platform-app", value: v })) as any).ref;
  app.idRef = await seal("app-id-4242");
  app.secretRef = await seal("s3cret-value-4242");
  await link(r, { refreshToken: "REFRESH-TOKEN-1234" });
  return (r.connector as any).refresh(r.host.capabilities.link, CLIENT);
}

describe("renewing a token", () => {
  it("lapses on HTTP 400", async () => {
    expect(await refreshing(() => json(400, { error: "invalid_grant" })))
      .toMatchObject({ ok: false, code: "token-lapsed" });
  });
  it("does not lapse on a network fault", async () => {
    expect(await refreshing(() => { throw new Error("socket closed"); }))
      .toMatchObject({ ok: false, code: "platform-error" });
  });
  it("does not lapse on a server error", async () => {
    expect(await refreshing(() => json(503, {})))
      .toMatchObject({ ok: false, code: "platform-error" });
  });
});

describe("a refusal of our own application", () => {
  it.each([401, 400])("does not lapse the client's link (%i)",
    async (status) => {
      expect(await refreshing(() => json(status,
        { error: "invalid_client" }))).toMatchObject({ ok: false,
        code: "platform-error" });
    });
});

// A link can always be removed, even when Google no longer knows the
// grant.
import { describe, expect, it } from "vitest";
import { at, channels, CLIENT, json, link, rig } from "./kit";

describe("unlink when the grant is already gone", () => {
  it("forgets the sealed credential and records revoked", async () => {
    const r = await rig([channels(), at("POST", "oauth2.googleapis.com",
      "/revoke", () => json(400, { error: "invalid_token",
        error_description: "Token is not revocable." }))]);
    await link(r, { refreshToken: r.refresh });
    const o: any = await r.connector.unlink(r.host.capabilities.link,
      CLIENT, "youtube");
    expect(o.ok).toBe(true);
    expect(o.connection?.state ?? o.record?.state).toBe("revoked");
  });
});

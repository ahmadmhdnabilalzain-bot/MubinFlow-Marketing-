// A re-link that fails leaves the old link working with its own token,
// never with a token of the grant that was turned down.
import { describe, expect, it } from "vitest";
import {
  ACCESS, at, CLIENT, healthy, json, link, linked,
} from "./kit";

const OTHER = "ACC-another-account-token";
const tokens = at("POST", "oauth2.googleapis.com", "token", (_u, _r, f) =>
  f.get("refresh_token") === "REF-another-grant"
    ? json(200, { access_token: OTHER, expires_in: 3600,
      scope: "https://www.googleapis.com/auth/business.manage" })
    : undefined as never);

describe("a re-link that is turned down", () => {
  it("does not leave its token in use", async () => {
    const x = await linked([tokens, ...healthy()]);
    const a = await link(x.r, { credential: "REF-another-grant",
      expectedTitle: "Somebody Else" });
    expect(a.ok).toBe(false);
    const from = x.r.seen.length;
    await x.r.connector.accountState(CLIENT, "google-business-profile");
    await x.r.connector.listConversations(CLIENT,
      "google-business-profile");
    const used = x.r.seen.slice(from).map((q) => q.headers.authorization)
      .filter(Boolean);
    expect(used.length).toBeGreaterThan(0);
    expect(new Set(used)).toEqual(new Set([`Bearer ${ACCESS}`]));
  });
});

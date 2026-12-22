// The rights check before a client's token is accepted, and the domain
// step a launch records for the client's screen.
import { describe, expect, it } from "vitest";
import { checkLaunchAccess, LAUNCH_RIGHTS } from "../src";
import { KEY, on, opts, reply, scripted, CLIENT } from "./kit";

const ACCOUNT = "0123456789abcdef0123456789abcdef";
const good = reply(200, { success: true, result: [] });
const who = { client: CLIENT, ref: "secret:site-host:abcd1234",
  accountId: ACCOUNT };

describe("checkLaunchAccess", () => {
  it("reads each part of the client's account and writes nothing",
    async () => {
      const s = scripted(on("GET", "/accounts/", good));
      expect(await checkLaunchAccess(opts(s.http), who))
        .toEqual({ ok: true, checked: true });
      expect(s.seen.map((r) => r.method)).toEqual(
        LAUNCH_RIGHTS.map(() => "GET"));
      for (const [i, r] of LAUNCH_RIGHTS.entries()) {
        expect(s.seen[i]!.url)
          .toContain(`/accounts/${ACCOUNT}${r.read}`);
        expect(s.seen[i]!.url).not.toContain(KEY);
      }
    });

  it("lists every part the token may not open", async () => {
    const s = scripted(on("GET", "/d1/", reply(403)),
      on("GET", "/workers/", reply(403)), on("GET", "/accounts/", good));
    const r = await checkLaunchAccess(opts(s.http), who);
    expect(r).toMatchObject({ ok: false, code: "scope-too-narrow",
      missing: ["d1", "workers"] });
    expect(JSON.stringify(r)).not.toContain(KEY);
  });

  it.each([[401, "token-rejected"], [404, "not-found"],
    [429, "rate-limited"], [500, "host-error"]])(
    "answers %i as %s, not as a missing right", async (status, code) => {
      const s = scripted(on("GET", "/accounts/", reply(status)));
      const r = await checkLaunchAccess(opts(s.http), who);
      expect(r).toMatchObject({ ok: false, code });
      expect(r).not.toHaveProperty("missing");
    });
});

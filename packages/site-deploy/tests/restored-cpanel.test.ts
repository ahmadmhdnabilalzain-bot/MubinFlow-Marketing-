// The client's cPanel: read back, recorded, rolled back when the check
// fails, and nothing published that was not approved.
import { afterAll, beforeAll, beforeEach, describe, expect, it }
  from "vitest";
import { fingerprintOf, goLiveElsewhere } from "../src";
import { DOMAIN, inputOf, siteOf } from "./launch-kit";
import { KEY } from "./kit";
import { clientHost, theirs, type Host } from "./switch-kit";

let cp: Host;
beforeAll(async () => { cp = await clientHost(); });
afterAll(() => cp.close());
beforeEach(() => cp.reset());

describe("live on the client's cPanel", () => {
  it("publishes, reads the domain back and records it", async () => {
    const i = inputOf("cpanel", cp.http);
    expect(await goLiveElsewhere(i))
      .toMatchObject({ ok: true, url: `https://${DOMAIN}` });
    expect(await cp.on("/")).toContain("Demo");
    expect(i.state.live?.fingerprint)
      .toBe(fingerprintOf(siteOf("Demo"), null));
    expect(JSON.stringify(i.state)).not.toContain(KEY);
    const writes = cp.state.writes;
    expect(await goLiveElsewhere(i)).toMatchObject({ already: true });
    expect(cp.state.writes).toBe(writes);
  });

  it("leaves the old site when the read-back fails", async () => {
    const was = theirs(cp);
    cp.state.stale = true;
    const i = inputOf("cpanel", cp.http);
    expect(await goLiveElsewhere(i)).toMatchObject({ ok: false });
    cp.state.stale = false;
    expect(await cp.on("/")).toContain("THEIR front page");
    expect(theirs(cp)).toBe(was);
    expect(i.state.failed?.n).toBe(1);
    expect(i.state.live).toBeUndefined();
  });

  it("publishes nothing the client has not approved", async () => {
    const was = theirs(cp);
    const i = { ...inputOf("cpanel", cp.http), approved: undefined };
    expect(await goLiveElsewhere(i))
      .toMatchObject({ ok: false, code: "release-missing" });
    expect(await cp.on("/")).toContain("THEIR front page");
    expect(theirs(cp)).toBe(was);
  });
});

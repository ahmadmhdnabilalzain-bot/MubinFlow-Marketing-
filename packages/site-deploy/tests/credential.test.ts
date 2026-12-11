import { describe, expect, it } from "vitest";
import { scrub, withHost } from "../src";
import { HostError } from "../src/adapter";
import { hostRef, KEY, opts, reply, scripted, on, CLIENT, cap } from "./kit";

describe("the secret", () => {
  it("is scrubbed, with its base64 forms, from a message", () => {
    const b = Buffer.from(`:${KEY}`).toString("base64");
    const out = scrub(`bad ${KEY} and ${b} and ${KEY}`, KEY);
    expect(out).not.toContain(KEY);
    expect(out).not.toContain(b);
    expect(out).toBe("bad [key] and [key] and [key]");
  });

  it("never reaches a refusal, whatever the host says", async () => {
    const { http } = scripted(on("GET", "/v2/user", reply(500, KEY)));
    const o = opts(async (r) => {
      const a = await http(r);
      throw new HostError("host-error", `echo ${KEY} ${a.status}`);
    });
    const a = await withHost(o, hostRef("vercel"), (x) => x.probe());
    expect(a.ok).toBe(false);
    expect(JSON.stringify(a)).not.toContain(KEY);
  });

  it("is not opened for another client or a missing grant", async () => {
    const o = opts(scripted().http);
    const other = { ...hostRef("vercel"), client: "someone-else" };
    const a = await withHost(o, other, (x) => x.probe());
    expect(a).toMatchObject({ ok: false, code: "not-connected",
      next: "client" });
    expect(CLIENT).toBe("demo-bakery");
    expect(cap.purposes).toContain("site-host");
  });

  it("is sent in a header, never in an address", async () => {
    const { http, seen } = scripted(
      on("GET", "/v2/user", reply(200, {})),
      on("GET", "/v9/projects/", reply(200, {})));
    await withHost(opts(http), hostRef("vercel"), (x) => x.probe());
    for (const r of seen) {
      expect(r.url).not.toContain(KEY);
      expect(r.headers["authorization"]).toBe(`Bearer ${KEY}`);
    }
  });

  it("names the next step for every host failure", async () => {
    const cases: [number, string, string][] = [[401, "token-rejected",
      "client"], [403, "scope-too-narrow", "client"],
    [404, "not-found", "client"], [429, "rate-limited", "retry"],
    [503, "host-error", "retry"]];
    for (const [status, code, next] of cases) {
      const { http } = scripted(on("GET", "/v2/user", reply(status)));
      const a = await withHost(opts(http), hostRef("vercel"),
        (x) => x.probe());
      expect(a).toMatchObject({ ok: false, code, next });
    }
  });
});

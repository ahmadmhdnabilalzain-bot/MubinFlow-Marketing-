// With no grant to renew from, the refusal names what is missing; a
// refusal Zoho does not document asks for a person, never for a wait.
import { describe, expect, it } from "vitest";
import { createCrmConnector } from "../src";
import { CLIENT, json, rig, type Route } from "./kit";

async function read(sealedValue: string | null, route: Route) {
  const base = await rig(route);
  let crm = base.crm;
  if (sealedValue !== null) {
    const s = await base.host.ports.secrets.seal(CLIENT,
      { purpose: "platform-token", value: sealedValue }) as { ref: string };
    crm = createCrmConnector({ secrets: base.host.ports.secrets,
      adapter: base.host.capabilities.adapter, clock: base.host.ports.clock,
      keyRef: () => s.ref, http: base.http });
  }
  const a: any = await crm.readContacts(CLIENT, { provider: "zoho" });
  return { a, seen: base.seen };
}
const ended: Route = () => json(401, { code: "INVALID_TOKEN",
  message: "invalid oauth token" });
const grant = { refreshToken: "RT-made-up-0001", clientId: "made-up-id",
  clientSecret: "made-up-secret" };

describe("no refresh grant", () => {
  it("is named when the plain token has ended", async () => {
    const { a } = await read(null, ended);
    expect(a.code).toBe("token-lapsed");
    expect(a.message).toMatch(/no refresh grant is sealed/);
    expect(a.message).toMatch(/refreshToken, clientId and clientSecret/);
  });
  it("names the part a grant lacks, and calls nobody", async () => {
    const { clientSecret: _s, ...part } = grant;
    const { a, seen } = await read(JSON.stringify(part), ended);
    expect(a.code).toBe("not-connected");
    expect(a.message).toMatch(/lacks clientSecret/);
    expect(a.message).not.toContain("RT-made-up");
    expect(seen).toHaveLength(0);
  });
});

describe("a refusal to renew that Zoho does not document", () => {
  for (const [name, status, body] of [
    ["Access Denied", 400, { error: "Access Denied" }],
    ["a new word", 200, { error: "something_new" }],
  ] as const) {
    it(`asks for a person: ${name}`, async () => {
      const { a } = await read(JSON.stringify(grant),
        () => json(status, body));
      expect(a.code).toBe("token-lapsed");
      expect(a.message).toMatch(/A person needs to check/);
      expect(a.message).toContain(body.error);
    });
  }
});

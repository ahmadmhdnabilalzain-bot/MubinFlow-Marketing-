// The four address forms behave after the switch as they did before,
// with our pages at the end. Their redirect rules are never copied.
import { afterAll, beforeAll, beforeEach, describe, expect, it }
  from "vitest";
import {
  clientHost, HTACCESS, order, publish, release, theirs, type Host,
} from "./switch-kit";

let host: Host;
beforeAll(async () => { host = await clientHost(); });
afterAll(() => host.close());
beforeEach(() => host.reset());
const FORMS = ["http://demo.example", "http://www.demo.example",
  "https://demo.example", "https://www.demo.example"];
const answers = () => Promise.all(FORMS.map(async (f) => {
  const r = await host.http({ method: "GET", url: `${f}/`, headers: {},
    manual: true });
  return r.status === 200 ? `${f} page` : `${f} ${r.status} ${
    r.headers["location"]}`;
}));

describe.each([["nothing", false, false], ["to https", true, false],
  ["to the bare name", false, true], ["both", true, true]])(
  "a site that redirects %s", (_w, https, bare) => {
    it("does so still, and shows our page where it showed one",
      async () => {
        host.state.force = { https, bare };
        const before = await answers();
        const r = await publish(order()(host), release("one"));
        expect(r, JSON.stringify(r)).toMatchObject({ code: "live" });
        expect(await answers()).toEqual(before);
        const rules = host.disk.get(HTACCESS)!.toString();
        expect(rules).not.toContain("[R=301,L]\nRewriteCond %{HTTP");
        for (const [n, line] of before.entries()) {
          if (line.endsWith("page")) {
            expect(await host.on("/")).toContain("<title>one</title>");
          } else expect((await answers())[n]).toBe(line);
        }
      });
  });

describe("a host that cannot tell http from https", () => {
  it("is offered the zip, with nothing of theirs written", async () => {
    Object.assign(host.state, { blind: true,
      force: { https: true, bare: false } });
    const was = theirs(host);
    expect(await publish(order()(host), release("one"))).toMatchObject({
      code: "nothing-changed", why: expect.stringMatching(/http/) });
    expect(theirs(host)).toBe(was);
    expect(host.disk.get(HTACCESS)!.toString()).not.toContain("MubinFlow");
  });
});

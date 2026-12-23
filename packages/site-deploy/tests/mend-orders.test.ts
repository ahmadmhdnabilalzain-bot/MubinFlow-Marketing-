// A second publish on a host that already serves a release of ours, by
// another order or other access facts: their redirects stay, and the
// way back leads to exactly what was live before.
import { afterAll, beforeAll, beforeEach, describe, expect, it }
  from "vitest";
import { goLiveElsewhere, rollbackElsewhere, type ElsewhereInput }
  from "../src";
import { memoryBackups } from "./backups";
import { inputOf, siteOf } from "./launch-kit";
import { clientHost, HTACCESS, theirs, type Host } from "./switch-kit";

let cp: Host;
beforeAll(async () => { cp = await clientHost(); });
afterAll(() => cp.close());
beforeEach(() => cp.reset());

const rules = () => cp.disk.get(HTACCESS)!.toString();
const order = (title: string) => inputOf("cpanel", cp.http,
  { files: siteOf(title), backups: memoryBackups() });
const http = async () => cp.http({ method: "GET", headers: {},
  manual: true, url: "http://demo.example/" });
const ok = async (i: ElsewhereInput) => {
  const r = await goLiveElsewhere(i);
  expect(r, JSON.stringify(r)).toMatchObject({ ok: true });
};
/** Order one is live on a site that sends http to https. */
async function first() {
  cp.state.force = { https: true, bare: false };
  const one = order("One");
  await ok(one);
  return one;
}
const folder = () => /mf-[a-z0-9]{16}/.exec(rules())![0];

describe.each(["another order", "changed access facts"])("%s", (who) => {
  const next = (one: ElsewhereInput) => who === "another order"
    ? order("Two")
    : { ...order("Two"), state: { ...one.state, staging:
      order("Two").state.staging! }, backups: memoryBackups(),
    host: { ...one.host, facts: { ...one.host.facts,
      host: "CP.demo.example" } } };

  it("keeps their https redirect, and goes back to the first release",
    async () => {
      const one = await first();
      const before = rules(), was = theirs(cp);
      const two = next(one);
      await ok(two);
      expect((await http()).headers["location"])
        .toBe("https://demo.example/");
      expect(await cp.on("/")).toContain("<title>Two</title>");
      expect(await rollbackElsewhere(two)).toMatchObject({ ok: true });
      expect(rules()).toBe(before);
      expect(await cp.on("/")).toContain("<title>One</title>");
      expect(theirs(cp)).toBe(was);
    });
});

describe("where the record beside the release cannot be trusted", () => {
  const spoils: [string, () => void][] = [
    ["is missing", () => cp.disk.delete(
      `/public_html/${folder()}/.htmfrecord`)],
    ["does not match their file", () => cp.put(HTACCESS, Buffer.from(
      rules().replace("RewriteEngine On", "RewriteEngine On\n# x")))],
  ];
  it.each(spoils)("it %s: writes nothing and waits for the team",
    async (_what, spoil) => {
      await first();
      spoil();
      const writes = cp.state.writes, two = order("Two");
      expect(await goLiveElsewhere(two)).toMatchObject({ ok: false,
        code: "unmatched-release", next: "triage" });
      expect(cp.state.writes).toBe(writes);
      expect(await goLiveElsewhere(two))
        .toMatchObject({ code: "unmatched-release" });
    });
});

it("an earlier order cannot take down a later order's release",
  async () => {
    const one = await first();
    await ok(order("Two"));
    const before = rules();
    expect(await rollbackElsewhere(one)).toMatchObject({ ok: false,
      code: "nothing-to-roll-back" });
    expect(rules()).toBe(before);
    expect(one.state.live).toBeDefined();
  });

it("a release before that cannot be checked: nothing is written",
  async () => {
    await first();
    const was = folder(), two = order("Two");
    await ok(two);
    const before = rules();
    cp.put(`/public_html/${was}/mf-marker.txt`, Buffer.from("changed"));
    expect(await rollbackElsewhere(two)).toMatchObject({ ok: false,
      code: "not-restored" });
    expect(rules()).toBe(before);
  });

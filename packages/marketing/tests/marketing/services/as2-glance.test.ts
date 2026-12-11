// Round 35, AS2: a profile the business links is looked at once
// before it is "not assessed" (LEDGER 4ec); "not assessed" is last.
import { describe, expect, it } from "vitest";
import { said, submission } from "./m2a-kit";
import { ask, t9Rig } from "./t9-kit";

const ADDR = "https://www.instagram.com/rimalroastery/";
const LOOK = { what: "Instagram profile, one glance", where: ADDR,
  how: "glance", when: "2026-12-09", glance: { oneLook: true,
    bio: "Small-batch coffee, Dubai", followersShown: "9,800" } };
const NOT = { what: "Instagram figures", area: "instagram",
  why: "The figures are not on the page.",
  wouldLetItBe: "The client connects the account.",
  whoCanGive: "The client's owner", unlockedBy: ["own-connection"] };

async function rig(body: (b: any) => void) {
  const r = await t9Rig();
  const { host } = await r.run("social-media-manager",
    "assessment-social", null);
  await r.ports.store.create("demo-bakery", "linked-account", {
    client: "demo-bakery", kind: "social", platform: "instagram",
    handle: "rimalroastery", address: ADDR, foundOn: "https://x.example/",
    place: "footer", foundAt: "2026-12-09T08:00:00.000Z",
    standing: "linked-from-the-site" });
  const s = submission("assessment-social", 1, "draft");
  delete (s.document.body as any).coverage;
  body(s.document.body);
  return ask(await host.call("artifact_submit", s));
}
const text = (b: any) => { b.findings[0].evidence += ` See ${ADDR}`; };

describe("a linked profile before 'not assessed'", () => {
  it("refuses 'not assessed' for a linked profile never looked at",
    async () => {
      const a = await rig((b) => { text(b); b.notAssessed = [NOT]; });
      expect(a.ok).toBe(false);
      expect(said(a)).toMatch(/glance|public_read/);
      expect(said(a)).toMatch(/before .*not assessed/i);
    });
  it("takes it once a glance row for that address is there", async () => {
    const a = await rig((b) => { text(b); b.looked.push(LOOK);
      b.notAssessed = [NOT]; });
    expect(a.ok, a.message).toBe(true);
  });
});

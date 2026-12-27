// The client's profile page and its door (LEDGER 4zq): what they add,
// change and remove, a document taken out with all that came from it,
// and a page they gave read into it as material.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { memoryRecords }
  from "../../../packages/worker-service/src/records";
import { ProfileView } from "../src/components/client/profile-view";
import {
  fileLink, profileAct, profileOf, type ProfileHost,
} from "../src/server/profile-node";

const CLIENT = "demo-bakery";
const URL = "https://demo-bakery.example.ae/cakes";
const nothing = async () => {};
const acts = { remove: nothing, confirm: nothing, change: nothing,
  add: nothing, removeDocument: nothing };
const sheet = { facts: [{ area: "product", say: "Cakes on three days' "
  + "notice.", page: "1" }], leftOut: [] };

function host(asked: string[] = []): ProfileHost {
  return { records: memoryRecords(),
    ports: { store: { get: async () => ({ ok: false }),
      list: async () => ({ ok: true, records: [] }) } } as never,
    page: async () => "[Page 1, taken]\nCakes on three days' notice.\n"
      + "[Page 2 was not read: too faint]",
    ask: async (q: { role: string; task: string }) => {
      asked.push(q.task);
      return { text: JSON.stringify(q.role === "client-onboarding" ? sheet
        : { lost: [], wrong: [], leftOut: [],
          words: "Nothing is lost." }) };
    } };
}
const live = async (h: ProfileHost) => (await profileOf(h, CLIENT)).facts
  .filter((f) => !f.removedAt && !f.replacedBy).map((f) => f.say);
const shown = async (h: ProfileHost) => renderToStaticMarkup(
  <ProfileView profile={await profileOf(h, CLIENT)} l="en" {...acts} />);
const link = (h: ProfileHost, url = URL) => fileLink(h, CLIENT, { url,
  words: `Our cakes: ${url}`, order: "o-1", service: "organic-social" });

describe("the client's own profile", () => {
  it("adds, changes and removes a line", async () => {
    const h = host();
    expect(await profileAct(h, CLIENT, { kind: "add", area: "buyer",
      say: "Office managers" })).toBe(true);
    const id = (await profileOf(h, CLIENT)).facts[0]!.id;
    await profileAct(h, CLIENT, { kind: "change", id, say: "Parents" });
    expect(await live(h)).toEqual(["Parents"]);
    expect(await shown(h)).toContain("Parents");
    const now = (await profileOf(h, CLIENT)).facts
      .find((f) => f.say === "Parents")!.id;
    await profileAct(h, CLIENT, { kind: "remove", id: now });
    expect(await live(h)).toEqual([]);
  });

  it("reads a page they gave, telling the seat whose it may be",
    async () => {
      const asked: string[] = [];
      const h = host(asked);
      await link(h);
      expect(await live(h)).toEqual(["Cakes on three days' notice."]);
      expect(asked[0]).toContain("may be their own or somebody else's");
      expect(asked[0]).toContain("Our cakes:");
      const d = (await profileOf(h, CLIENT)).documents[0]!;
      expect([d.kind, d.ref, d.pages, d.unread?.length])
        .toEqual(["link", URL, 2, 1]);
      expect(await shown(h)).toContain("Pages not read: 1");
    });

  it("never reads a site that shuts agents out", async () => {
    const h = host();
    await link(h, "https://www.instagram.com/demo");
    expect((await profileOf(h, CLIENT)).documents).toEqual([]);
  });

  it("takes a document out with all that came from it", async () => {
    const h = host();
    await link(h);
    const id = (await profileOf(h, CLIENT)).documents[0]!.id;
    expect(await profileAct(h, CLIENT, { kind: "remove-document", id }))
      .toBe(true);
    expect(await live(h)).toEqual([]);
    expect(await shown(h)).not.toContain("demo-bakery.example.ae");
  });
});

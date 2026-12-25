// A film or website address changed after the client approved: the old
// approval and the campaign made on it are dropped, and both are asked
// again.
import { describe, expect, it } from "vitest";
import type { AdsCreative } from "../src/ads-ports";
import type { AdsState } from "../src/ads-order";
import { at, C, FORM, ORDER, own, rig, START } from "./ads-kit";

const film = (id: string) => `https://youtu.be/${id}`;
const form = (id: string, site: string) => ({ ...FORM, goal: "visits",
  platforms: [{ platform: "youtube", adAccount: null }],
  accounts: { "youtube-film": film(id), "youtube-site": site } }) as never;

async function atMoney() {
  const r = rig({ form: form("aaaaaaaaaaa", "https://a.example/"),
    writes: ["youtube"] });
  const ad = (): AdsCreative => ({ id: "cr-youtube", platform: "youtube",
    text: { en: "Fresh bread", ar: "" },
    film: r.st.form!.accounts!["youtube-film"]!,
    site: r.st.form!.accounts!["youtube-site"]! });
  r.ports.bid = async () => ({ aed: 1, why: "small budget" });
  r.ports.preview.show = async () => ({ link: "https://app.example/p",
    creatives: [ad()] });
  r.ports.preview.rewrite = async () => ad();
  await r.pay(); r.st.linked = [own("youtube")];
  await r.tick(START);
  r.act({ kind: "approve-creative", creative: "cr-youtube" });
  await r.tick(at(1));
  const state = async () => (await r.records.get<AdsState>("ads-order",
    `${C}/${ORDER}`))!;
  return { r, state };
}

describe.each([["film", "bbbbbbbbbbb", "https://a.example/"],
  ["website", "aaaaaaaaaaa", "https://b.example/"]])(
  "a changed %s", (_what, id, site) => {
    it("is approved again, and the campaign made again", async () => {
      const w = await atMoney();
      expect((await w.state()).built.youtube).toBeDefined();
      w.r.st.form = form(id, site);
      await w.r.tick(at(2));
      const s = await w.state();
      expect(s.creatives["cr-youtube"]).toMatchObject({
        status: "shown", creative: { film: film(id), site } });
      expect(s.built.youtube).toBeUndefined();
      expect(s.moneyAsked).toBeUndefined();
      expect(w.r.log.filter((x) => x === "build:youtube")).toHaveLength(1);
    });
  });

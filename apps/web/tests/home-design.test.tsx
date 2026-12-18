// Round 7 home rules: six full screens, each with its own picture and
// its own layout; every picture is one of ours, made from the demo
// client's brief and tagged with that business (LEDGER 4og).
import { readdirSync, readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Cover, Ledger, Piece, type Reading,
} from "../src/components/client/home-screens-a";
import { Dial, Frame, Index, Poster,
} from "../src/components/client/home-screens-b";

const src = (f: string) => readFileSync(`src/${f}`, "utf8");
const row: Reading = { key: "r", name: "Reach", standing: "Ahead",
  tone: "accent", values: [1, 2, 3], latest: "3", path: "p" };
const steps = [{ key: "a", name: "A", done: true },
  { key: "b", name: "B", done: false }];
const html = () => [
  renderToStaticMarkup(<Cover hello="h" title="t" waiting="3" label="l"
    reviewNow="r" clear="c" questions="q" open="1" count={3} />),
  renderToStaticMarkup(<Piece src="/p.jpg" title="t" lead="l" action="a"
    platform="P" due="d" words="w" />),
  renderToStaticMarkup(<Ledger rows={[row]} title="t" lead="l" latest="x"
    href="/f" />),
  renderToStaticMarkup(<Frame title="t" lead="l" href="/p" />),
  renderToStaticMarkup(<Dial done="1" all="6" title="t" lead="l"
    steps={steps} href="/s" />),
  renderToStaticMarkup(<Poster title="t" lead="l" href="/o" />),
  renderToStaticMarkup(<Index title="t" places={[{ href: "/x", name: "n" }]}
  />)];
const attr = (h: string[], a: string) => h.map((x) =>
  new RegExp(`${a}="([^"]+)"`).exec(x)?.[1]);

describe("the client home, round 7", () => {
  it("is six screens in a fixed order", () => {
    expect(attr(html(), "data-band")).toEqual(["hero", "piece", "figures",
      "plan", "setup", "orders", "index"]);
    const page = src("app/client/page.tsx");
    const at = ["<Cover", "<Piece", "<Ledger", "<Frame", "<Dial",
      "<Poster", "<Index"].map((x) => page.indexOf(x));
    expect(at.every((x, i) => x > 0 && (i === 0 || x > at[i - 1]!)))
      .toBe(true);
  });
  it("gives every screen its own layout: no two bands alike", () => {
    const l = attr(html(), "data-layout");
    expect(new Set(l).size).toBe(7);
  });
  it("gives every screen its own picture", () => {
    const p = html().map((x) => /data-photo="([^"]+)"/.exec(x)?.[1]);
    expect(p).not.toContain(undefined);
    expect(new Set(p).size).toBe(7);
  });
  it("makes each of the six screens a full screen tall", () => {
    for (const h of html().slice(0, 6)) {
      expect(h).toContain("min-h-[calc(100svh-5.5rem)]");
    }
  });
  it("shows the piece as a card: platform, time, words", () => {
    expect(html()[1]).toContain('data-testid="piece-card"');
    for (const x of ["P", "d", "w"]) expect(html()[1]).toContain(`>${x}<`);
  });
  it("gives each target its path beside its latest reading", () => {
    expect(html()[2]).toContain(">p</p>");
  });
  it("keeps the doors and their test ids", () => {
    const all = html().join("");
    for (const id of ["waiting", "questions", "figures", "plan", "setup",
      "orders"]) expect(all).toContain(`data-testid="tile-${id}"`);
  });
});

describe("the home pictures", () => {
  const dir = "src/app/art/bakery";
  const tags = JSON.parse(readFileSync(`${dir}/tags.json`, "utf8")) as
    Record<string, { business: string; subject: string[]; brief: string[] }>;
  const files = readdirSync(dir).filter((f) => f.endsWith(".jpg"));
  it("carries the business each picture was made for", () => {
    expect(files.length).toBeGreaterThanOrEqual(5);
    for (const f of files) {
      expect(tags[f]!.business, f).toBe("Kestrel Bakery");
      expect(tags[f]!.subject.join(" ").length, f).toBeGreaterThan(20);
      expect(tags[f]!.brief.join(" "), f).toMatch(/bakery/i);
    }
    expect(Object.keys(tags).sort()).toEqual([...files].sort());
  });
  it("uses every picture in a band and no picture of another trade", () => {
    const art = src("components/ui/bakery.tsx");
    for (const f of files) expect(art).toContain(`bakery/${f}`);
    expect(src("components/client/home-screens-a.tsx")
      + src("components/client/home-screens-b.tsx"))
      .not.toMatch(/art\/(lantern|horizon|steps|glass|ribbon)/);
  });
});

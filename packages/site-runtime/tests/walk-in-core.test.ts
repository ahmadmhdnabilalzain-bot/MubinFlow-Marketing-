import { describe, expect, it } from "vitest";
import { parseWalkIn } from "../src/walk-in/spec";
import { arrivalPose, cropOf, mixCrop, projectPoint, targetRect }
  from "../src/walk-in/pose";
import { createWalk } from "../src/walk-in/walk";
import { spring } from "../src/walk-in/spring";
import { firstWords, pageHtml } from "../src/walk-in/page";
import { pageFaults, stubPage, UNWRITTEN,
  wordsFor } from "../src/walk-in/pages";

const leaf = (id: string) => ({ id, name: `MubinFlow - ${id}`,
  page: `${id}.html`, screen: { file: `${id}.webp`, focus: [0, 0, 0.5] } });
const spec = () => ({ brand: "MubinFlow", headline: "H", lead: "L",
  colours: { ink: "#10151C", paper: "#F4F6F8", accent: "#F7C948",
    slate: "#AEB7C4" }, links: [{ label: "Book a demo", href: "#c" }],
  model: "folio.glb",
  leaves: [leaf("a"), leaf("b"), leaf("c")] });

describe("walk-in data", () => {
  it("accepts a whole spec", () => {
    expect(parseWalkIn(spec()).leaves).toHaveLength(3);
  });
  it("reads back the data as a build writes it", () => {
    const once = parseWalkIn(spec());
    expect(parseWalkIn(JSON.parse(JSON.stringify(once)))).toEqual(once);
  });
  it("names what is missing", () => {
    const bad = spec();
    bad.leaves[1]!.screen.file = "";
    expect(() => parseWalkIn(bad)).toThrow(/leaves\[1\]\.screen\.file/);
  });
  it("refuses two leaves at one address", () => {
    const bad = spec();
    bad.leaves[1]!.id = "a";
    expect(() => parseWalkIn(bad)).toThrow(/twice/);
  });
  it("refuses a leaf that leads to no page of its own", () => {
    const bad = spec();
    bad.leaves[0]!.page = "#/a";
    expect(() => parseWalkIn(bad)).toThrow(/leaves\[0\]\.page/);
  });
  it("refuses a colour that is not a hex colour", () => {
    const bad = spec();
    bad.colours.ink = "url(x)";
    expect(() => parseWalkIn(bad)).toThrow(/colours\.ink/);
  });
});

describe("the end of the walk-in", () => {
  // a leaf turned 20 degrees: exact unit vectors
  const c = Math.cos(Math.PI / 9), sn = Math.sin(Math.PI / 9);
  const surface = { centre: [1.7, 0.9, 0.2], right: [c, 0, -sn],
    up: [0, 1, 0], normal: [sn, 0, c], width: 1.6, height: 1.0 } as const;
  const corners = [[-1, 1], [1, 1], [-1, -1], [1, -1]] as const;
  const check = (vw: number, vh: number, aspect: number, fov: number,
    drawn = fov) => {
    const rect = targetRect(vw, aspect);
    const pose = arrivalPose(surface, rect, { width: vw, height: vh }, fov);
    for (const [sx, sy] of corners) {
      const p = [0, 1, 2].map((i) => surface.centre[i]! +
        surface.right[i]! * sx * 0.8 + surface.up[i]! * sy * 0.5) as
        [number, number, number];
      const q = projectPoint(p, pose, { width: vw, height: vh }, drawn);
      expect(q[0]).toBeCloseTo(sx < 0 ? rect.x : rect.x + rect.w, 3);
      expect(q[1]).toBeCloseTo(sy > 0 ? rect.y : rect.y + rect.h, 3);
    }
  };
  it("lands the screen on the page picture, laptop", () => {
    check(1440, 900, 1.6, 30);
  });
  it("lands it on a phone and on a wider picture", () => {
    check(390, 844, 1.6, 30);
    check(1440, 900, 1.6, 45);
  });
  it("catches a camera drawn with another lens (planted)", () => {
    expect(() => check(1440, 900, 1.6, 30, 33)).toThrow();
  });
});

describe("what a screen shows", () => {
  it("opens to the whole picture, covering from the top", () => {
    const wide = cropOf(1600, 824, 1.6, null);
    expect(wide.h).toBeCloseTo(1, 6);
    expect(wide.w * 1600 / (wide.h * 824)).toBeCloseTo(1.6, 6);
    // a screen is read from its left edge: that edge is never cut
    expect(wide.x).toBe(0);
    const tall = cropOf(1074, 1376, 1.6, null);
    expect([tall.x, tall.y, tall.w]).toEqual([0, 0, 1]);
    expect(1074 / (1376 * tall.h)).toBeCloseTo(1.6, 6);
  });
  it("keeps a close crop unstretched and inside the picture", () => {
    const c = cropOf(2880, 1800, 1.6, [0.61, 0.16, 0.385]);
    expect([c.x, c.y, c.w]).toEqual([0.61, 0.16, 0.385]);
    expect(c.w * 2880 / (c.h * 1800)).toBeCloseTo(1.6, 6);
    const low = cropOf(2880, 1800, 1.6, [0.9, 0.9, 0.5]);
    expect(low.x + low.w).toBeCloseTo(1, 6);
    expect(low.y + low.h).toBeCloseTo(1, 6);
  });
  it("lets a close crop run past the foot, never cut at the side", () => {
    const c = cropOf(2880, 1800, 1.2, [0.161, 0.04, 0.818]);
    expect([c.x, c.y, c.w]).toEqual([0.161, 0.04, 0.818]);
    expect(c.h).toBeGreaterThan(1);
  });
  it("goes from the close crop to the whole", () => {
    const a = { x: 0.2, y: 0.4, w: 0.5, h: 0.5 };
    const b = { x: 0, y: 0, w: 1, h: 1 };
    expect(mixCrop(a, b, 0)).toEqual(a);
    expect(mixCrop(a, b, 1)).toEqual(b);
    expect(mixCrop(a, b, 0.5).w).toBeCloseTo(0.75, 6);
  });
});

describe("ways in and out", () => {
  const rig = () => {
    const log: string[] = [];
    let arrive = (): void => {};
    const walk = createWalk(3, {
      enter: (i) => {
        log.push(`enter ${i}`);
        return new Promise<void>((r) => { arrive = r; });
      },
      leave: (i) => log.push(`leave ${i}`),
      face: (i) => log.push(`face ${i}`),
      open: (i) => log.push(`open ${i}`),
    });
    return { walk, log, arrive: async () => { arrive(); await null; } };
  };
  it("a press walks in, then opens the product's page", async () => {
    const { walk, log, arrive } = rig();
    walk.press(1);
    expect(log).toEqual(["enter 1"]);
    await arrive();
    expect(log).toEqual(["enter 1", "open 1"]);
  });
  it("a cancelled walk goes back and opens nothing", async () => {
    const { walk, log, arrive } = rig();
    walk.press(2);
    walk.cancel();
    await arrive();
    expect(log).toEqual(["enter 2", "leave 2"]);
    expect(walk.walking()).toBeNull();
    expect(walk.facing()).toBe(2);
  });
  it("coming back from a page walks out at the same panel", () => {
    const { walk, log } = rig();
    walk.back(2);
    expect(log).toEqual(["face 2", "leave 2"]);
    expect(walk.facing()).toBe(2);
  });
  it("turns leaf by leaf, stops at the ends, follows scroll", () => {
    const { walk, log } = rig();
    walk.turn(1); walk.turn(1); walk.turn(1);
    expect(log).toEqual(["face 1", "face 2"]);
    walk.scrolled(0);
    expect(walk.facing()).toBe(0);
  });
  it("ignores a second press on the way in", () => {
    const { walk, log } = rig();
    walk.press(0); walk.press(1);
    expect(log).toEqual(["enter 0"]);
  });
});

describe("a trial page with a product's filed words", () => {
  const s = parseWalkIn(spec());
  const words = { heading: "A heading", ctaLabel: "Book",
    english: "# A heading\n\nFirst <line>.\n\n## More\n\n- one\n- two" };
  it("shows them as headings, paragraphs and a list", () => {
    const page = stubPage(s, s.leaves[0]!, words);
    for (const part of ["<h1>A heading</h1>", "<p>First &#60;line&#62;.</p>",
      "<h2>More</h2>", "<li>one</li>", "<li>two</li>", "data-walk-back"]) {
      expect(page).toContain(part);
    }
    expect(page).toContain(`>Book</a>`);
    expect(page).not.toContain(UNWRITTEN);
    expect(page.match(/<h1>/g)).toHaveLength(1);
  });
  it("shows a filed comparison as a table", () => {
    const page = stubPage(s, s.leaves[0]!,
      { ...words, english: "- At | Apart | Together\n- Files | Two | One" });
    expect(page).toContain("<tr><th>At</th><th>Apart</th>");
    expect(page).toContain("<tr><td>Files</td><td>Two</td>");
  });
  it("finds a product's words in the filed copy, by its name", () => {
    const filed = { pages: [{ name: "Marketing", en: words }] };
    expect(wordsFor(filed, "Brand - Marketing")).toEqual(words);
    expect(wordsFor(filed, "Brand - Projects")).toBeUndefined();
    expect(() => wordsFor({}, "Brand - Marketing")).toThrow("pages");
    expect(() => wordsFor({ pages: [{ name: "Marketing", en: {} }] },
      "Brand - Marketing")).toThrow("Marketing");
  });
});

describe("an opening must end on a full product page", () => {
  const full = `<img data-walk-screen src="a.webp">` +
    ["what", "replaces", "does", "start", "action"]
      .map((n) => `<section data-section="${n}">words</section>`).join("") +
    `<a data-walk-back href="index.html">Back</a>`;
  it("accepts a full page", () => {
    expect(pageFaults(full)).toEqual([]);
  });
  it("refuses a screenshot with three bullets (planted)", () => {
    const thin = `<img data-walk-screen src="a.webp"><ul><li>a</li></ul>` +
      `<a data-walk-back href="index.html">Back</a>`;
    expect(pageFaults(thin)).toContain("it has no section: replaces");
  });
  it("refuses a page whose words are not written (planted)", () => {
    expect(pageFaults(full.replace("words", "words not written yet")))
      .toEqual(["its words are not written yet"]);
  });
  it("refuses a page with no way back or no first screen", () => {
    expect(pageFaults(full.replace("data-walk-back ", "")))
      .toEqual(["it has no way back to the opening"]);
    expect(pageFaults(full.replace("data-walk-screen ", "")))
      .toEqual(["its first picture is not the walked-in screen"]);
  });
});

describe("the outer leaves opening on arrival", () => {
  const run = (ms: number) => {
    const s = { x: 1, v: 0 }, seen: number[] = [];
    for (let t = 0; t < ms; t += 16) seen.push(spring(s, 0, 16));
    return seen;
  };
  it("starts folded and settles at rest within a second", () => {
    const seen = run(1200);
    expect(seen[0]).toBeGreaterThan(0.9);
    expect(Math.abs(seen.at(-1)!)).toBeLessThan(0.01);
  });
  it("is damped: it never swings past the rest angle", () => {
    expect(Math.min(...run(2000))).toBeGreaterThan(-0.005);
  });
  it("holds together after a long stall between frames", () => {
    const s = { x: 1, v: 0 };
    expect(Math.abs(spring(s, 0, 2000))).toBeLessThan(0.05);
  });
});

describe("the words on the opening", () => {
  it("says the screens are a demo where the data says so", () => {
    const html = pageHtml(parseWalkIn({ ...spec(), note: "Demo data" }));
    expect(html).toContain('<p class="wi-note">Demo data</p>');
    expect(pageHtml(parseWalkIn(spec()))).not.toContain("wi-note");
  });
  it("draws the main button's arrow, never types it", () => {
    const html = pageHtml(parseWalkIn({ ...spec(), links: [
      { label: "Go", href: "go.html", kind: "button" }] }));
    expect(html).toMatch(/Go<svg class="wi-arrow"[^>]*aria-hidden="true"/);
  });
});

describe("the thread beside the wordmark", () => {
  it("is drawn only for a brand that asks for it", () => {
    const html = pageHtml(parseWalkIn({ ...spec(), thread: true }));
    expect(html).toContain('<svg class="wi-thread"');
    expect(pageHtml(parseWalkIn(spec()))).not.toContain("wi-thread");
  });
});

describe("the opening's panels", () => {
  it("mark each leaf as a link to its page, holding its screen", () => {
    const s = parseWalkIn(spec());
    const html = pageHtml(s);
    expect(html.match(/data-mf-panel/g)).toHaveLength(3);
    for (const l of s.leaves) {
      expect(html).toMatch(new RegExp(`<a[^>]*data-mf-panel[^>]*href="${
        l.page}"[^>]*><img src="${l.screen.file}"`));
    }
  });
});

describe("the page's first words on the way in", () => {
  it("wait behind the screen for each product's walk", () => {
    const html = pageHtml(parseWalkIn(spec()), ["<h1>One system</h1>"]);
    expect(html).toContain('class="wi-first" data-first="0" ' +
      'aria-hidden="true"><h1>One system</h1>');
    expect(pageHtml(parseWalkIn(spec()))).not.toContain("wi-first");
  });

  it("are the product page's own heading and first paragraph", () => {
    expect(firstWords('<img><article>\n<h1 id="a">Whole</h1>\n<p>One ' +
      "system.</p>\n<p>More.</p></article>"))
      .toBe("<h1>Whole</h1><p>One system.</p>");
    expect(firstWords("<p>no heading</p>")).toBe("");
  });
});

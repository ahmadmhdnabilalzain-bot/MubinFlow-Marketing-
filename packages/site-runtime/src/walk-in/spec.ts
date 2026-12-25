// The data that directs one walk-in opening. Everything a client's site
// changes (words, colours, links, which screens, in what order) is here,
// read from a file and checked once at the edge.

export interface WalkInLeaf {
  /** The product's address: `#/id`. */
  id: string;
  name: string;
  summary: string;
  points: string[];
  /** The real screen: one file for wide windows, one for phones. */
  screen: { wide: string; narrow: string };
}

export interface WalkInSpec {
  brand: string;
  headline: string;
  lead: string;
  colours: { ink: string; paper: string; accent: string; slate: string };
  font?: string;
  links: { label: string; href: string }[];
  contact: string;
  /** The folio model, a glb file. */
  model: string;
  leaves: WalkInLeaf[];
}

type Obj = Record<string, unknown>;

const fail = (at: string, why: string): never => {
  throw new Error(`walk-in data: ${at} ${why}`);
};
const obj = (v: unknown, at: string): Obj =>
  v !== null && typeof v === "object" && !Array.isArray(v) ?
    v as Obj : fail(at, "must be an object");
const text = (v: unknown, at: string): string =>
  typeof v === "string" && v.trim() !== "" ? v : fail(at, "is missing");
const list = (v: unknown, at: string): unknown[] =>
  Array.isArray(v) && v.length > 0 ? v : fail(at, "must be a list");

function colour(v: unknown, at: string): string {
  const s = text(v, at);
  return /^#[0-9a-f]{6}$/i.test(s) ? s : fail(at, "is not a hex colour");
}

function leafOf(v: unknown, i: number): WalkInLeaf {
  const at = `leaves[${i}]`, o = obj(v, at), s = obj(o.screen, `${at}.screen`);
  const id = text(o.id, `${at}.id`);
  if (!/^[a-z0-9-]+$/.test(id)) fail(`${at}.id`, "is not a plain address");
  return { id, name: text(o.name, `${at}.name`),
    summary: text(o.summary, `${at}.summary`),
    points: list(o.points, `${at}.points`)
      .map((p, n) => text(p, `${at}.points[${n}]`)),
    screen: { wide: text(s.wide, `${at}.screen.wide`),
      narrow: text(s.narrow, `${at}.screen.narrow`) } };
}

export function parseWalkIn(v: unknown): WalkInSpec {
  const o = obj(v, "file"), c = obj(o.colours, "colours");
  const leaves = list(o.leaves, "leaves").map(leafOf);
  const ids = leaves.map((l) => l.id);
  const twice = ids.find((id, i) => ids.indexOf(id) !== i);
  if (twice) fail(`address #/${twice}`, "is used twice");
  return {
    brand: text(o.brand, "brand"), headline: text(o.headline, "headline"),
    lead: text(o.lead, "lead"), contact: text(o.contact, "contact"),
    model: text(o.model, "model"),
    ...(o.font === undefined ? {} : { font: text(o.font, "font") }),
    colours: { ink: colour(c.ink, "colours.ink"),
      paper: colour(c.paper, "colours.paper"),
      accent: colour(c.accent, "colours.accent"),
      slate: colour(c.slate, "colours.slate") },
    links: list(o.links, "links").map((l, i) => {
      const x = obj(l, `links[${i}]`);
      return { label: text(x.label, `links[${i}].label`),
        href: text(x.href, `links[${i}].href`) };
    }),
    leaves,
  };
}

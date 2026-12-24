// The data that directs one walk-in opening. Everything a client's site
// changes (words, colours, links, which screens, in what order) is here,
// read from a file and checked once at the edge.

export type Focus = [x: number, y: number, w: number];

export interface WalkInLeaf {
  id: string;
  name: string;
  /** The product's own full page, a file beside the opening's. */
  page: string;
  /** The real screen, and the close crop the folio shows at rest (left,
   * top and width, as parts of the picture). */
  screen: { file: string; focus: Focus };
}

export interface WalkInSpec {
  brand: string;
  headline: string;
  lead: string;
  colours: { ink: string; paper: string; accent: string; slate: string };
  /** The brand's own lettering, a picture; the name is its text. */
  wordmark?: string;
  /** Said under the screens, as the rule on example figures asks. */
  note?: string;
  /** A thread of the accent beside the wordmark, and its warm glow. */
  thread?: boolean;
  fonts: { weight: number; file: string }[];
  links: { label: string; href: string; kind: LinkKind }[];
  /** The folio model, a glb file. */
  model: string;
  leaves: WalkInLeaf[];
}
export type LinkKind = "button" | "outline" | "link";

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

const part = (v: unknown, at: string): number =>
  typeof v === "number" && v >= 0 && v <= 1 ? v :
    fail(at, "must be between 0 and 1");

/** A page of this site: a plain file name, never an anchor. */
const page = (v: unknown, at: string): string => {
  const s = text(v, at);
  return /^[a-z0-9-]+\.html$/.test(s) ? s : fail(at, "is not a page");
};

function focusOf(v: unknown, at: string): Focus {
  const [x, y, w] = list(v, at).map((n, i) => part(n, `${at}[${i}]`));
  if (x === undefined || y === undefined || !w) {
    return fail(at, "is not left, top and width");
  }
  return [x, y, w];
}

function leafOf(v: unknown, i: number): WalkInLeaf {
  const at = `leaves[${i}]`, o = obj(v, at), s = obj(o.screen, `${at}.screen`);
  const id = text(o.id, `${at}.id`);
  if (!/^[a-z0-9-]+$/.test(id)) fail(`${at}.id`, "is not a plain address");
  return { id, name: text(o.name, `${at}.name`),
    page: page(o.page, `${at}.page`),
    screen: { file: text(s.file, `${at}.screen.file`),
      focus: focusOf(s.focus, `${at}.screen.focus`) } };
}

function linkOf(v: unknown, i: number): WalkInSpec["links"][number] {
  const at = `links[${i}]`, x = obj(v, at), kind = x.kind ?? "link";
  if (kind !== "button" && kind !== "outline" && kind !== "link") {
    return fail(`${at}.kind`, "is not button, outline or link");
  }
  return { label: text(x.label, `${at}.label`),
    href: text(x.href, `${at}.href`), kind };
}

function fontOf(v: unknown, i: number): WalkInSpec["fonts"][number] {
  const at = `fonts[${i}]`, o = obj(v, at);
  return typeof o.weight === "number" ?
    { weight: o.weight, file: text(o.file, `${at}.file`) } :
    fail(`${at}.weight`, "is not a number");
}

// none named is a whole answer: the built data carries an empty list
const fontsOf = (v: unknown): WalkInSpec["fonts"] => {
  if (v === undefined) return [];
  return Array.isArray(v) ? v.map(fontOf) : fail("fonts", "must be a list");
};

export function parseWalkIn(v: unknown): WalkInSpec {
  const o = obj(v, "file"), c = obj(o.colours, "colours");
  const leaves = list(o.leaves, "leaves").map(leafOf);
  const ids = leaves.map((l) => l.id);
  const twice = ids.find((id, i) => ids.indexOf(id) !== i);
  if (twice) fail(`address ${twice}`, "is used twice");
  return {
    brand: text(o.brand, "brand"), headline: text(o.headline, "headline"),
    lead: text(o.lead, "lead"), model: text(o.model, "model"),
    ...(o.note === undefined ? {} : { note: text(o.note, "note") }),
    ...(o.thread === true ? { thread: true } : {}),
    ...(o.wordmark === undefined ? {} :
      { wordmark: text(o.wordmark, "wordmark") }),
    fonts: fontsOf(o.fonts),
    colours: { ink: colour(c.ink, "colours.ink"),
      paper: colour(c.paper, "colours.paper"),
      accent: colour(c.accent, "colours.accent"),
      slate: colour(c.slate, "colours.slate") },
    links: list(o.links, "links").map(linkOf),
    leaves,
  };
}

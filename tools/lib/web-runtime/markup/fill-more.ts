// Content checks of the motion pieces and the headline preset (R2B).
// Nothing is filled from a sample: the words, the bar names and the
// headline are the client's own, read from the fallback markup.
import { all, textOf, type El } from "./html";
import { no, ok, type Fill } from "./fill-base";

type Nodes = (El | string)[];
const squash = (s: string): string => s.replace(/\s+/g, " ").trim();
const num = (s: string | undefined) => (s !== undefined && s !== ""
  && Number.isFinite(Number(s)) ? Number(s) : undefined);

// pieces the owner's bans refuse (docs/standards/ui-bans-2.md, part C):
// a loader on its own is a page wait, which a built site never has;
// orbs and "thinking" dots stand for "smart" or busy where nothing is
// being made; an assistant pill is a control that does nothing
const BANNED: Record<string, string> = {
  orb: "orbs used to mean \"smart\"", thinking: "\"thinking\" dots where "
    + "nothing is being made", "loader-dots": "\"thinking\" dots where "
    + "nothing is being made", "assistant-pill": "a pill that stands for "
    + "\"smart\" and does nothing",
  "loader-bar": "a page wait; a built site has no loading screen",
  "loader-ring": "a page wait; a built site has no loading screen",
};

function piece(id: string, n: Nodes, given: Record<string, any>): Fill {
  const kind = given["id"] ?? "glow-card";
  if (BANNED[kind]) return no(`${id}: "${kind}" is refused by the UI bans `
    + `(ui-bans-2, part C): ${BANNED[kind]}`);
  const lines = all(n, "p", "h2", "h3", "h4", "strong", "span", "small",
    "figcaption", "caption").map((e) => textOf(e.kids)).filter(Boolean);
  const lead = String(given["label"] ?? "") || lines[0]
    || textOf(n.filter((k) => typeof k === "string"));
  if (!lead) return no(`${id}: the piece needs the client's own words `
    + `(the label prop, or a first line in the fallback)`);
  if (kind === "glow-card") {
    return lines.length < 2 ? no(`${id}: glow-card needs two lines in its`
      + ` fallback (a title and a note), both the client's own`)
      : ok({ label: lines[0], note: lines[1] });
  }
  if (kind !== "chart-bars") return ok({ label: lead });
  const bars = all(n, "li").map((li) => ({ name: textOf(li.kids),
    v: num(li.attrs["data-value"]) }));
  if (bars.length < 2 || bars.some((b) => !b.name || b.v === undefined)) {
    return no(`${id}: chart-bars needs two or more <li data-value="0-100">`
      + `name</li> bars of the client's own figures`);
  }
  return ok({ label: lead, names: bars.map((b) => b.name),
    values: bars.map((b) => b.v) });
}

function headline(id: string, n: Nodes, given: Record<string, any>): Fill {
  const text = squash(String(given["text"] ?? ""));
  if (!text) return no(`${id}: "text" must be the client's own headline `
    + '(the sample "Dubai" is never used)');
  const read = squash(textOf(n));
  return read === text ? ok({ text }) : no(`${id}: the fallback must read `
    + `the same headline as "text" ("${text}"); it reads "${read}"`);
}

function stack(id: string, n: Nodes, given: Record<string, any>): Fill {
  const layers: any[] = given["layers"] ?? [];
  const kinds = (k: string) => layers.filter((l) => l.kind === k).length;
  const bad = layers.find((l) => l.kind === "scene"
    && l.scene !== "env-scene");
  if (bad) return no(`${id}: scene layer "${bad.id}" must `
    + "name env-scene: objects are never drawn in code");
  const clips = all(n, "video").map((v) => v.attrs["src"]
    ?? all(v.kids, "source")[0]?.attrs["src"] ?? "");
  if (clips.length < kinds("video") || clips.some((c) => !c)) {
    return no(`${id}: ${kinds("video")} video layer(s) need that many `
      + '<video src="..."> of the order\'s own clips in the fallback');
  }
  const src = all(n, "img").map((i) => i.attrs["src"] ?? "");
  const words = all(n, "p", "h2", "h3", "h4", "figcaption")
    .map((e) => textOf(e.kids)).filter(Boolean);
  if (src.length < kinds("image") || src.some((s) => !s)) {
    return no(`${id}: ${kinds("image")} image layer(s) need that many `
      + '<img src="..."> of the order\'s own pictures in the fallback');
  }
  if (words.length < kinds("text")) {
    return no(`${id}: ${kinds("text")} text layer(s) need that many lines `
      + 'of the client\'s own words in the fallback');
  }
  const alts = all(n, "img").map((i) => squash(i.attrs["alt"] ?? ""));
  return ok({ images: src.slice(0, kinds("image")),
    words: words.slice(0, kinds("text")), alts: alts.filter(Boolean),
    videos: clips.slice(0, kinds("video")),
    files: [...src.slice(0, kinds("image")),
      ...clips.slice(0, kinds("video"))] });
}

export const MORE: Record<string, (id: string, n: Nodes,
  given: Record<string, any>) => Fill> = {
  "ui-motion-piece": piece, "text-preset": headline, "layer-stack": stack,
};

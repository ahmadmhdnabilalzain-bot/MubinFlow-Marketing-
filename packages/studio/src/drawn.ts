// No film puts an object drawn in code on a client's screen (5ad, 4sf,
// 4tn). These components and subjects build a named thing from shapes,
// so the seat doors (the writer's catalogue and the render routes) do
// not offer them and refuse them by name.
export const DRAWN_WHY = "objects are never drawn in code: ask the "
  + "picture seat for a generated picture or film, or use the client's "
  + "own picture or a supplied 3D model";

export const DRAWN_COMPONENTS: Record<string, string> = {
  puppet: "it draws a character in code",
  "puppet-figure": "it draws a person in code",
  "geo-globe": "it draws a globe in code",
};
/** scene-3d subjects made from shapes; `text` and `file` stay. */
export const DRAWN_SUBJECTS = ["bottle", "sculpture", "block"];

/** The plain refusal for one component and its props, or null. */
export function drawnRefusal(component: unknown, props: unknown)
  : string | null {
  const id = String(component);
  if (Object.hasOwn(DRAWN_COMPONENTS, id)) {
    return `${id}: refused, ${DRAWN_COMPONENTS[id]}; ${DRAWN_WHY}`;
  }
  const subject = (props as { subject?: unknown } | null)?.subject;
  return id === "scene-3d" && DRAWN_SUBJECTS.includes(String(subject))
    ? `scene-3d: subject "${String(subject)}" refused, it is built from `
      + `shapes; ${DRAWN_WHY}` : null;
}

/** Refusals for every clip of a composition. */
export function drawnRefusals(comp: unknown): string[] {
  const tracks = (comp as { tracks?: { clips?: { component?: unknown;
    props?: unknown }[] }[] } | null)?.tracks ?? [];
  return tracks.flatMap((t) => t.clips ?? [])
    .flatMap((c) => drawnRefusal(c.component, c.props) ?? []);
}

/** Canvas or WebGL code that builds a solid object, in a page. */
const SOLIDS = new RegExp([
  "(?:Sphere|Box|Cylinder|Cone|Lathe|Torus|TorusKnot|Icosahedron|"
    + "Octahedron|Dodecahedron|Tetrahedron|Capsule|Tube|RoundedBox)"
    + "(?:Buffer)?Geometry\\b",
  "\\bsd(?:Box|Sphere|Torus|Cylinder|Capsule|Cone|Cap|Tor|Oct|RoundBox|"
    + "Star|Frame)\\s*\\(",
].join("|"));

export function drawnSource(source: string): string | null {
  const all = [...source.matchAll(new RegExp(SOLIDS, "g"))];
  const sky = /\bBackSide\b/.test(source);
  const hit = all.find((m) => !(sky && /^(Sphere|Box)/.test(m[0])));
  return hit ? `the page builds a solid object from shapes (${hit[0]}); `
    + DRAWN_WHY : null;
}

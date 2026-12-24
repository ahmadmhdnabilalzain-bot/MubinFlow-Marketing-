// No film puts an object drawn in code on a client's screen (5ad, 4sf,
// 4tn). These components and subjects build a named thing from shapes,
// so the seat doors (the writer's catalogue and the render routes) do
// not offer them and refuse them by name.
import { COMPONENT_SHOWS, REFUSED_COMPONENTS }
  from '../../../tools/lib/own-pieces.mjs';

export const DRAWN_WHY = "objects are never drawn in code: ask the "
  + "picture seat for a generated picture or film, or use the client's "
  + "own picture or a supplied 3D model";

/** scene-3d subjects made from shapes; `text` and `file` stay. */
export const DRAWN_SUBJECTS = ["bottle", "sculpture", "block"];

/** Props that would take an outline of the caller's own making. Only
 * our fixed marks, type, the logo and charts are drawn. */
export const OUTLINE_PROPS: Record<string, string[]> = {
  "gfx-stroke": ["path"], "path-morph": ["fromPath", "toPath"],
};
export const OUTLINE_SHAPES = ["shape", "fromShape", "toShape"];

/** Shapes that draw a thing (5bd): a star burst, a ribbon, a price tag
 * with its hole. A badge's lettering sits on a plain circle. */
export const DRAWN_SHAPES: Record<string, string[]> = {
  'gfx-badge': ['burst', 'ribbon', 'tag'],
};

function freeOutline(id: string, props: Record<string, unknown>): boolean {
  const own = Object.hasOwn(OUTLINE_PROPS, id) ? OUTLINE_PROPS[id]! : [];
  return own.length > 0 && [...own, ...OUTLINE_SHAPES].some((k) =>
    own.includes(k) ? props[k] !== undefined : props[k] === "path");
}

/** The plain refusal for one component and its props, or null. */
export function drawnRefusal(component: unknown, props: unknown)
  : string | null {
  const id = String(component);
  if (Object.hasOwn(REFUSED_COMPONENTS, id)) {
    return `${id}: refused, ${REFUSED_COMPONENTS[id]}; ${DRAWN_WHY}`;
  }
  if (!Object.hasOwn(COMPONENT_SHOWS, id)) {
    return `${id}: refused, it is not on the list of pieces; ${DRAWN_WHY}`;
  }
  const given = (props ?? {}) as Record<string, unknown>;
  if (freeOutline(id, given)) {
    return `${id}: refused, a free outline is a drawing; use its fixed `
      + `shapes, type, the logo or a chart; ${DRAWN_WHY}`;
  }
  const shape = String(given.shape);
  if (Object.hasOwn(DRAWN_SHAPES, id) && DRAWN_SHAPES[id]!.includes(shape)) {
    return `${id}: shape "${shape}" refused, it draws a thing; use a `
      + `circle behind the lettering; ${DRAWN_WHY}`;
  }
  const subject = given.subject;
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

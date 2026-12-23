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

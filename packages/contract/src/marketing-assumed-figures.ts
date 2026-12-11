// The figures of a plan the agency assumed or the client has not
// given. A document that carries one is provisional: the host lists
// each figure by its path, the engine holds the release until each is
// confirmed or replaced, and the envelope says so (`provisional`).
import { z } from "zod";

type Node = unknown;

const isObject = (v: Node): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

/** True for `{ assumed, basis, source, date }` and for
 * `{ notKnown, askedOf }`: a figure that is not yet the client's. */
export function marketingIsUnconfirmed(v: Node): boolean {
  if (!isObject(v)) return false;
  return ("assumed" in v && "basis" in v)
    || ("notKnown" in v && "askedOf" in v);
}

/** The path of each assumed or not-known figure in a body, dotted,
 * in reading order. */
export function marketingUnconfirmedFigures(body: Node,
  at: string[] = []): string[] {
  if (marketingIsUnconfirmed(body)) return [at.join(".")];
  if (Array.isArray(body)) {
    return body.flatMap((x, i) =>
      marketingUnconfirmedFigures(x, [...at, String(i)]));
  }
  if (!isObject(body)) return [];
  return Object.entries(body).flatMap(([k, x]) =>
    marketingUnconfirmedFigures(x, [...at, k]));
}

/** A document whose body holds an unconfirmed figure is marked
 * provisional in its envelope: a check, so a plan cannot be made
 * final with a figure nobody has confirmed. */
export function marketingRequireProvisional(
  doc: { envelope: { provisional?: unknown }; body: unknown },
  ctx: z.RefinementCtx,
): void {
  const open = marketingUnconfirmedFigures(doc.body);
  if (open.length > 0 && doc.envelope.provisional === undefined) {
    ctx.addIssue({ code: "custom", path: ["envelope", "provisional"],
      message: `${open.length} figure(s) are assumed or not known `
        + `(${open.slice(0, 3).join(", ")}): the document is provisional` });
  }
}

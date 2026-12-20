// The host's own report: every part of the product as on, off or not
// connected, each with the words that say why. The operator's health
// screen shows this report as it is.
export type PartState = "on" | "off" | "not-connected";

export type Part = {
  /** A stable id: `connector:meta`, `vendor:model`, `payments`, ... */
  id: string; state: PartState;
  /** Why, in plain words; names a missing secret, never its value. */
  note: string;
};

export type PartReport = { at: string; parts: Part[] };

/** Collects the parts as the host is built. */
export function partBook() {
  const parts: Part[] = [];
  const add = (id: string, state: PartState, note: string) => {
    parts.push({ id, state, note });
  };
  return {
    on: (id: string, note = "on") => add(id, "on", note),
    off: (id: string, note = "switched off in the configuration") =>
      add(id, "off", note),
    notConnected: (id: string, note: string) =>
      add(id, "not-connected", note),
    /** Puts a part in place of the one of the same id (or adds it). */
    set: (id: string, state: PartState, note: string) => {
      const at = parts.findIndex((p) => p.id === id);
      if (at < 0) add(id, state, note); else parts[at] = { id, state, note };
    },
    find: (id: string) => parts.find((p) => p.id === id),
    report: (at: string): PartReport => ({ at, parts: [...parts] }),
  };
}
export type PartBook = ReturnType<typeof partBook>;

/** The answer every use of a part gives while it is off or has no
 * secret: the code the ports use, and the part named. */
export const notConnected = (part: Part | undefined, id: string) =>
  `${id}: ${part ? part.state.replace("-", " ") : "not connected"}`
  + (part ? ` (${part.note})` : "");

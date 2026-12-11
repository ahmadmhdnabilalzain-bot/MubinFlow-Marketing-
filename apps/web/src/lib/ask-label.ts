// What a waiting entry is called on the client's page. The queue's own
// words ("client-brief v2", a class id, an agent id) are for the
// agency; the client sees a document's name, or a plain line.
export type AskLabel =
  | { kind: "document"; artifact: string; version: number }
  | { kind: "approval" } | { kind: "work" };

export function askLabel(w: { kind: string; what: string }): AskLabel {
  const m = /^([a-z0-9-]+) v(\d+)$/.exec(w.what);
  if (w.kind === "document" && m) {
    return { kind: "document", artifact: m[1] as string,
      version: Number(m[2]) };
  }
  return w.kind === "action" ? { kind: "approval" } : { kind: "work" };
}

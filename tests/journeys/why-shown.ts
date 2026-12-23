// Why a client was not shown their pieces: the words a journey fails
// with. "0 previews" alone does not say whether nothing was made, or
// what was made was held, or the order never started.
type Read = { get<T>(kind: string, key: string):
  Promise<T | null | undefined> };
type Piece = { id?: string; status?: string; check?: string;
  reasons?: string[]; stage?: string };

export async function whyNotShown(rec: Read, key: string): Promise<string> {
  const o = await rec.get<{ stage?: string; pieces?: Piece[] }>(
    "social-order", key);
  if (!o) return `no order record at ${key}`;
  const p = o.pieces ?? [];
  if (p.length === 0) {
    return `the order has no pieces: ${JSON.stringify(o).slice(0, 1500)}`;
  }
  return p.map((x) => `${x.id}: ${x.status}, check ${x.check ?? "none"}, `
    + `stage ${x.stage ?? "none"}: ${(x.reasons ?? []).join("; ")
      .slice(0, 600) || "no reason kept"}`).join("\n");
}

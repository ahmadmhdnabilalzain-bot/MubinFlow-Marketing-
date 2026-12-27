// The alarm records of a kit's stub store, kept as the real store keeps
// them, so a held row can be raised and read in every order test.
type Row = { record: { subject: string; kind: string }; version: number };

export function alarmStore(other: Record<string, unknown> = {}) {
  const kept = new Map<string, Row>();
  const put = async (_c: string, col: string, record: Row["record"]) => {
    if (col !== "alarm") return { ok: true };
    const key = `${record.kind}/${record.subject}`;
    kept.set(key, { record, version: (kept.get(key)?.version ?? 0) + 1 });
    return { ok: true };
  };
  return { ...other, create: put, replace: put,
    get: async (_c: string, col: string, id: string) => {
      // the client's settings are the kit's own to answer
      const own = other["settings"] as (() => unknown) | undefined;
      if (col === "settings" && own) return own();
      const got = col === "alarm" ? kept.get(id) : undefined;
      return got ? { ok: true, ...got } : { ok: false, code: "not-found" };
    } };
}

// A store of plain rows, for a lookup that only reads and replaces.
export type Rows = Record<string, any[]>;

export function fakeStore(data: Rows) {
  data["job"] ??= [{ number: J1 }, { number: J2 }];
  const replaced: { shelf: string; record: any }[] = [];
  const store: any = {
    replaced,
    get: async (_c: string, shelf: string, id: string) => {
      const record = (data[shelf] ?? []).find((r) => r.id === id);
      return record ? { ok: true, record, version: 1 }
        : { ok: false, code: "not-found", message: "none" };
    },
    list: async (_c: string, shelf: string, f?: (r: any) => boolean) => ({
      ok: true, records: (data[shelf] ?? []).filter((r) => !f || f(r))
        .map((record) => ({ record, version: 1 })) }),
    replace: async (_c: string, shelf: string, record: any) => {
      replaced.push({ shelf, record });
      return { ok: true };
    },
    create: async (_c: string, shelf: string, record: any) => {
      (data[shelf] ??= []).push(record);
      return { ok: true };
    },
    transaction: async (_c: string, fn: (t: any) => any) => {
      const value = await fn(store);
      return value;
    },
  };
  return store;
}

export const J1 = "C-0001-J001", J2 = "C-0001-J002";
export const CLIENT = "client-a", P = "2027-02-01-28d";

export const doc = (job: string, version = 1,
  status = "changes-requested", more: object = {}) => ({ jobNumber: job,
  period: P, key: "rim-202702-001", body: {}, ...more,
  envelope: { artifact: "copy-deliverable", version, status, reviews: [],
    openItems: [{ item: `open of ${job}` }], ledger: [] } });

import { openPgHost, type PgHost } from "../src";
import { freshDb } from "./kit";
import { raceSuite } from "./races";

raceSuite(async (): Promise<[PgHost, PgHost]> => {
  const db = await freshDb();
  const open = async () => {
    const r = await openPgHost(db);
    if (!r.ok) throw new Error(r.message);
    return r.host;
  };
  return [await open(), await open()];
});

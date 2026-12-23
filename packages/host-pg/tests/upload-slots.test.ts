// An upload in progress survives a restart and a second copy of the
// host: its address is kept in the database, hashed, for one client
// and one use.
import { describe, expect, it } from "vitest";
import { openPgHost } from "../src";
import { freshHost } from "./kit";

const C = "demo-bakery";
const film = () => (async function* () {
  yield new Uint8Array([0, 0, 0, 24, 0x66, 0x74, 0x79, 0x70, 0x69, 0x73,
    0x6f, 0x6d]);
})();
async function asked() {
  const { host, db } = await freshHost();
  const a = await host.ports.files.uploadAddress(C, { purpose: "media",
    name: "f.mp4", size: 12, ttlSeconds: 900 });
  if (!a.ok) throw new Error(a.message);
  const again = await openPgHost(db);
  if (!again.ok) throw new Error(again.message);
  return { db, files: again.host.ports.files, upload: a.upload,
    token: a.url.split("/").pop()! };
}

describe("an upload address on the database host", () => {
  it("is honoured by another copy, once", async () => {
    const r = await asked();
    expect((await r.files.receiveUpload(r.token, film(), C)).ok).toBe(true);
    expect((await r.files.receiveUpload(r.token, film(), C)).ok).toBe(false);
    expect((await r.files.finishUpload(C, r.upload)).ok).toBe(true);
  });
  it("serves its own client only, and is kept hashed", async () => {
    const r = await asked();
    const rows = await r.db.query("select ref, convert_from(bytes, 'UTF8') "
      + "as text from file_pieces");
    expect(JSON.stringify(rows.rows)).not.toContain(r.token);
    expect((await r.files.receiveUpload(r.token, film(), "other-shop")).ok)
      .toBe(false);
    expect((await r.files.receiveUpload(r.token, film(), C)).ok).toBe(true);
  });
});

// The bytes in the database, in pieces of 1 MiB, so no one row is
// large and a file of 256 MiB is 256 rows. A piece is sent as base64
// text and decoded by the database: far faster than a byte array on
// the in-process form. A write replaces the pieces of its reference in
// one transaction, under a lock for that file.
import { forClient } from "./scope";
import type { SqlRunner } from "./sql";
import { S } from "./stmts";
import type { BlobStore } from "./blobs";

/** The size of one piece, in bytes. */
export const PIECE_BYTES = 1024 * 1024;

/** Keeps bytes in the `file_pieces` table. */
export function dbBlobs(db: SqlRunner, piece = PIECE_BYTES): BlobStore {
  return {
    kind: "db",
    put: (client, ref, bytes) => db.transaction(async (tx) => {
      const c = forClient(tx, client);
      await c.run(S.lockFile, ref);
      await c.run(S.pieceDrop, ref);
      for (let n = 0, at = 0; at < bytes.length; n += 1, at += piece) {
        await c.run(S.pieceAdd, ref, n, Buffer.from(
          bytes.subarray(at, at + piece)).toString("base64"));
      }
    }),
    get: async (client, ref) => {
      const rows = (await forClient(db, client).run(S.pieceAll, ref)).rows;
      const parts = rows.map((r) => Buffer.from(String(r.text), "base64"));
      const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
      let at = 0;
      for (const p of parts) { out.set(p, at); at += p.length; }
      return out;
    },
    putStream: (client, ref, stream) => db.transaction(async (tx) => {
      const c = forClient(tx, client);
      await c.run(S.lockFile, ref);
      await c.run(S.pieceDrop, ref);
      let n = 0;
      let held = Buffer.alloc(0);
      const add = (b: Uint8Array) =>
        c.run(S.pieceAdd, ref, n++, Buffer.from(b).toString("base64"));
      for await (const part of stream) {
        held = Buffer.concat([held, part]);
        while (held.length >= piece) {
          await add(held.subarray(0, piece));
          held = held.subarray(piece);
        }
      }
      if (held.length > 0) await add(held);
    }),
    getStream: async (client, ref) => {
      const c = forClient(db, client);
      const total = Number((await c.run(S.pieceTotal, ref)).rows[0]?.total);
      if (!total) return null;
      async function* pieces() {
        for (let n = 0; ; n += 1) {
          const r = (await c.run(S.pieceOne, ref, n)).rows[0];
          if (!r) return;
          yield new Uint8Array(Buffer.from(String(r.text), "base64"));
        }
      }
      return { stream: pieces(), size: total };
    },
    move: (client, from, to) => db.transaction(async (tx) => {
      const c = forClient(tx, client);
      await c.run(S.lockFile, to);
      await c.run(S.pieceDrop, to);
      await c.run(S.pieceMove, from, to);
    }),
    remove: (client, ref) => db.transaction(async (tx) => {
      const c = forClient(tx, client);
      await c.run(S.lockFile, ref);
      await c.run(S.pieceDrop, ref);
    }),
  };
}

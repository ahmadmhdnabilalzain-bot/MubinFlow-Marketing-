// Ids that two processes never give twice. A process takes a block of
// numbers from the database, uses them in order, and takes the next
// block before the last runs out; the ids of one run are in order,
// those of two runs are not. A block not used is not given back.
import { marketingIds } from "@payroll/marketing/marketing";
import { acrossClients } from "./scope";
import type { SqlRunner } from "./sql";
import { S } from "./stmts";

/** Numbers taken at one time. */
export const ID_BLOCK = 1000;
/** A block is taken early, when this many are left. */
const EARLY = 500;

type Block = { n: number; end: number };

/** A source of ids, from blocks kept in the database. */
export async function pgIds(db: SqlRunner, block = ID_BLOCK):
Promise<() => string> {
  const take = async (): Promise<Block> => {
    const r = await acrossClients(db).run(S.idsTake, block);
    const n = Number(r.rows[0]!.first);
    return { n, end: n + block };
  };
  let now = await take();
  let spare: Block | null = null, taking = false;
  const early = () => {
    if (spare || taking || now.end - now.n > EARLY) return;
    taking = true;
    take().then((b) => { spare = b; }).catch(() => undefined)
      .finally(() => { taking = false; });
  };
  return () => {
    if (now.n >= now.end) {
      if (!spare) throw new Error("ids: the next block has not arrived");
      now = spare; spare = null;
    }
    const id = marketingIds(now.n)();
    now.n += 1;
    early();
    return id;
  };
}

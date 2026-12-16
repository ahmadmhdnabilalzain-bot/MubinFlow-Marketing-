// The folder of a job or a client, from the tables of the database
// (LEDGER 4ki): the same tree the file host writes to disk, made from
// the Store's records by the one function both hosts share.
import {
  marketingClientFolder, marketingJobFolder, type MarketingFolderFile,
  type MarketingStoreOps,
} from "@payroll/marketing/marketing";

/** One client's folder as a tree, or an error that says why not. */
export async function pgClientFolder(store: MarketingStoreOps,
  client: string): Promise<MarketingFolderFile[]> {
  const r = await marketingClientFolder(store, client);
  if (!r.ok) throw new Error(`${r.code}: ${r.message}`);
  return r.files;
}

/** One job's folder as a tree. */
export async function pgJobFolder(store: MarketingStoreOps, client: string,
  job: string): Promise<MarketingFolderFile[]> {
  const r = await marketingJobFolder(store, client, job);
  if (!r.ok) throw new Error(`${r.code}: ${r.message}`);
  return r.files;
}

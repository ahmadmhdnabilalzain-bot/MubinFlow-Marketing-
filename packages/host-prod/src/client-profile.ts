// The production host's part of the client's one profile (LEDGER 4zq):
// a writer's brief with the profile in it, filled on first read from
// what the Store holds of earlier orders.
import type { ServiceRecords } from "@payroll/marketing-worker-service";
import {
  briefWithProfile, type ProfileBrief,
} from "../../../tools/lib/client-dossier.mjs";
import { storeOlder } from "../../../tools/lib/client-dossier-store.mjs";
import type { ProdHost } from "./build";

export { storeOlder };

/** A writer's brief with the client's profile in it. */
export const profiled = <B extends ProfileBrief>(records: ServiceRecords,
  store: ProdHost["ports"]["store"], client: string, brief: B) =>
  briefWithProfile(records, client, brief,
    { older: storeOlder(store) });

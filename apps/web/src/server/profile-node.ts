// The client's one profile in the app (LEDGER 4zq): where it is kept,
// what the chat reads and files, and what the client sees, changes and
// removes. Loaded by Node as it is (see `loadServer`), never bundled.
import {
  marketingDossierChange, marketingDossierConfirm,
  marketingDossierRemove, type MarketingDossier,
} from "@payroll/contract";
import type {
  MarketingDossierPort, MarketingIntakeReader, MarketingPorts,
} from "@payroll/marketing/marketing";
import {
  fileRecords, type ServiceRecords,
} from "@payroll/marketing-worker-service";
import path from "node:path";
import {
  readDossier, remember, writeDossier,
} from "../../../../tools/lib/client-dossier.mjs";
import {
  fileOldUploads, storeOlder,
} from "../../../../tools/lib/client-dossier-store.mjs";
import { fileDocument, type SheetAsk }
  from "../../../../tools/lib/document-sheet.mjs";

export type ProfileHost = { ports: Pick<MarketingPorts, "store"
  | "files">; records: ServiceRecords;
  reader?: MarketingIntakeReader | undefined;
  /** The sheet's two seats; absent: a document is kept unread. */
  ask?: SheetAsk | undefined };

/** The folder's records when the host names one. */
export const profileRecords = (env = process.env) => {
  const f = env["MARKETING_SERVICE_FOLDER"] ?? env["MARKETING_RUN_FOLDER"];
  return f ? fileRecords(path.join(f, "service")) : undefined;
};

const older = (h: ProfileHost) => ({ older: storeOlder(h.ports.store) });

export const profileOf = (h: ProfileHost, client: string):
Promise<MarketingDossier> => readDossier(h.records, client, older(h));

/** Earlier uploads with no sheet yet are read and sheeted, once. */
export async function sheetOldUploads(h: ProfileHost, client: string) {
  const { reader, ask } = h;
  if (!reader || !ask) return;
  await fileOldUploads({ store: h.ports.store, records: h.records, client,
    ask,
    read: async (c, ref) => {
      const r = await h.ports.files.read(c, ref);
      return r.ok ? r.bytes : null;
    },
    text: async (bytes, name) => {
      const r = await reader({ bytes, purpose: "other",
        extension: path.extname(name).slice(1).toLowerCase() });
      return r.ok ? r.text : "";
    } });
}

/** The chat's door to the profile. */
export function profilePort(h: ProfileHost): MarketingDossierPort {
  return {
    read: (client) => profileOf(h, client),
    keep: async (client, facts) => {
      await remember(h.records, client, facts);
    },
    file: async (client, doc) => {
      await fileDocument(h.records, client, doc,
        h.ask ? { ask: h.ask } : {});
    },
  };
}

export type ProfileAct = { kind: "remove" | "confirm"; id: string }
  | { kind: "change"; id: string; say: string };

/** What the client does on their profile; false when there is no such
 * line. Only their own record is ever opened. */
export async function profileAct(h: ProfileHost, client: string,
  a: ProfileAct, at = new Date().toISOString()): Promise<boolean> {
  const d = await profileOf(h, client);
  const next = a.kind === "remove" ? marketingDossierRemove(d, a.id, at)
    : a.kind === "confirm" ? marketingDossierConfirm(d, a.id, at)
      : marketingDossierChange(d, a.id, "say" in a ? a.say : "", at);
  if (!next) return false;
  await writeDossier(h.records, next);
  return true;
}

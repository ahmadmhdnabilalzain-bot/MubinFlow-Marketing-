// The client's one profile in the app (LEDGER 4zq): where it is kept,
// what the chat reads and files, and what the client sees, changes and
// removes. Loaded by Node as it is (see `loadServer`), never bundled.
import {
  marketingDossierChange, marketingDossierConfirm,
  marketingDossierDocumentRemove, marketingDossierRemove,
  type MarketingDossier, type MarketingDossierArea,
} from "@payroll/contract";
import type {
  MarketingDossierPort, MarketingIntakeReader, MarketingPorts,
} from "@payroll/marketing/marketing";
import type { ProdHost } from "@payroll/marketing-host-prod";
import {
  profileStore, type ServiceRecords,
} from "@payroll/marketing-worker-service";
import path from "node:path";
import {
  read as readPage, shutOut,
} from "../../../../packages/web-read/src/index";
import {
  changeDossier, readDossier, remember,
} from "../../../../tools/lib/client-dossier.mjs";
import { chatNoTry } from "../../../../tools/lib/seat-silence.mjs";
import {
  fileOldUploads, storeOlder,
} from "../../../../tools/lib/client-dossier-store.mjs";
import { fileDocument, type SheetAsk }
  from "../../../../tools/lib/document-sheet.mjs";

export type ProfileHost = { ports: Pick<MarketingPorts, "store"
  | "files">; records: ServiceRecords;
  reader?: MarketingIntakeReader | undefined;
  /** The sheet's two seats; absent: a document is kept unread. */
  ask?: SheetAsk | undefined;
  /** A page's text by its address; absent: our guarded web reader. */
  page?: ((url: string) => Promise<string>) | undefined };

/** The one profile store, the same as every service reads: the service
 * folder, else the production host's database, else the app's. */
export async function profileRecords(prod: ProdHost | undefined,
  other: () => Promise<ServiceRecords>): Promise<ServiceRecords> {
  if (prod) {
    const m = await import("@payroll/marketing-host-prod");
    return m.profileRecords(prod);
  }
  const rest = await other();
  return profileStore(process.env, () => rest);
}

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
    // a silent seat: nothing is filed, so it is read another time
    text: async (bytes, name) => {
      try {
        const r = await reader({ client, bytes, purpose: "other",
          extension: path.extname(name).slice(1).toLowerCase() });
        return r.ok ? r.text : "";
      } catch (e) {
        if (chatNoTry(e)) return null;
        throw e;
      }
    } });
}

// public addresses only, judged at every hop (the reader's own guard)
async function webText(url: string): Promise<string> {
  const proxy = process.env["HTTPS_PROXY"] ?? process.env["https_proxy"];
  const r = await readPage(url, proxy ? { upstream: proxy } : {});
  return r.status >= 200 && r.status < 300 && r.markdown.trim()
    ? [r.title, r.markdown, ...r.notes.filter((n) => n.includes("cut"))]
      .filter(Boolean).join("\n\n") : "";
}

// their terms forbid reading them by machine: never opened
const SOCIAL = new RegExp("^https?://([^/]*\\.)?(instagram|facebook|"
  + "tiktok|snapchat|linkedin|youtube|twitter|x|wa)\\.(com|me)([/?#]|$)",
"i");

/** A page the client gave, read and filed as a document. A social
 * account's address stays in their words and is never opened. */
export async function fileLink(h: ProfileHost, client: string,
  l: Parameters<NonNullable<MarketingDossierPort["link"]>>[1]) {
  if (SOCIAL.test(l.url) || shutOut(l.url)) return;
  const text = await (h.page ?? webText)(l.url).catch(() => "");
  await fileDocument(h.records, client, { name: l.url, kind: "link",
    ref: l.url, text, words: l.words, service: l.service, order: l.order,
    product: l.product, ...(text ? {} : { bytes: Buffer.from(l.url) }) },
  h.ask ? { ask: h.ask } : {});
}

const noted = (e: Error) => {
  console.error(`the client's profile was not written: ${e.message}`);
};

/** The chat's door to the profile. */
export function profilePort(h: ProfileHost): MarketingDossierPort {
  return {
    read: (client) => profileOf(h, client),
    keep: async (client, facts) => {
      await remember(h.records, client, facts);
    },
    // a sheet that cannot be filed never stops the chat
    file: async (client, doc) => {
      await fileDocument(h.records, client, doc,
        h.ask ? { ask: h.ask } : {}).catch(noted);
    },
    link: async (client, l) => { await fileLink(h, client, l).catch(noted); },
  };
}

export type ProfileAct =
  | { kind: "remove" | "confirm" | "remove-document"; id: string }
  | { kind: "change"; id: string; say: string }
  | { kind: "add"; area: MarketingDossierArea; say: string;
    product?: string | undefined };

const done = (d: MarketingDossier, a: Exclude<ProfileAct,
  { kind: "add" }>, at: string): MarketingDossier | null => {
  if (a.kind === "remove") return marketingDossierRemove(d, a.id, at);
  if (a.kind === "remove-document") {
    return marketingDossierDocumentRemove(d, a.id, at);
  }
  return a.kind === "confirm" ? marketingDossierConfirm(d, a.id, at)
    : marketingDossierChange(d, a.id, "say" in a ? a.say : "", at);
};

/** What the client does on their profile; false when there is no such
 * line. Only their own record is ever opened. */
export async function profileAct(h: ProfileHost, client: string,
  a: ProfileAct, at = new Date().toISOString()): Promise<boolean> {
  await profileOf(h, client);
  if (a.kind === "add") {
    return (await remember(h.records, client, [{ area: a.area, say: a.say,
      ...(a.product ? { product: a.product } : {}),
      source: { kind: "client-page", ref: "your profile" } }], at))
      .length > 0;
  }
  let changed = false;
  await changeDossier(h.records, client, (d) => {
    const next = done(d, a, at);
    changed = next !== null;
    return next;
  });
  return changed;
}

// The search order starts when the client's intake chat is handed over
// (LEDGER 5di, 4st): the site the client gave in the chat becomes the
// order the clock then takes step by step. No person is asked.
import {
  arabicAloneReady, fileRecords, memoryRecords, recordSearchStep,
  startSearchOrder,
  type ServiceRecords,
} from "@payroll/marketing-worker-service";
import { marketingChatKey } from "@payroll/contract";
import { languagesAsked }
  from "../../../../tools/lib/social-languages.mjs";
import type { ChatPorts } from "./chat-run";

export type SearchStart =
  | { started: true; order: string; site: string }
  | { started: false; why: "other-service" | "not-handed-over"
    | "no-site" | "no-chat" | "no-language"
    | "arabic-not-ready" };

/** The address the client said, made whole; null when none was given. */
export function siteOf(said: string | undefined): string | null {
  const t = (said ?? "").trim().split(/\s+/)[0] ?? "";
  if (!t || /^(none|no)$/i.test(t)) return null;
  const url = /^https?:\/\//i.test(t) ? t : `https://${t}`;
  try {
    const u = new URL(url);
    return u.hostname.includes(".") ? u.href : null;
  } catch { return null; }
}

/** Starts the search order of a client whose chat for it is signed. */
export async function startSearchFromChat(ports: ChatPorts,
  records: ServiceRecords, client: string): Promise<SearchStart> {
  const r = await ports.store.get(client, "intake-chat",
    marketingChatKey(client, "search-optimisation"));
  if (!r.ok) return { started: false, why: "no-chat" };
  const s = r.record;
  if (s.service !== "search-optimisation") {
    return { started: false, why: "other-service" };
  }
  if (s.status !== "handed-over") {
    return { started: false, why: "not-handed-over" };
  }
  const site = siteOf(s.floor["site"]?.value);
  if (!site) return { started: false, why: "no-site" };
  // the client's answer rules the order; none means none starts (5bf)
  const languages = languagesAsked(s.floor["language"]?.value);
  if (!languages) return { started: false, why: "no-language" };
  if (!languages.includes("en") && !arabicAloneReady()) {
    return { started: false, why: "arabic-not-ready" };
  }
  const o = await startSearchOrder(records, client, s.order, site, false,
    undefined, languages);
  await recordSearchStep(records, client, o.id, "brief");
  // a signed hand-over is the client's own confirmation of the read-back
  await recordSearchStep(records, client, o.id, "readback",
    "the chat was handed over");
  return { started: true, order: o.id, site };
}

/** The service's records: files when the host names a folder. */
export function serviceRecords(folder?: string): ServiceRecords {
  return folder ? fileRecords(folder) : memoryRecords();
}

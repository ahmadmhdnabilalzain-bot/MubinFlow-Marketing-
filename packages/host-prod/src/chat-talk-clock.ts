// The clock of a chat that has no order (LEDGER 5dp): a client's question
// before any order belongs to no sweep of an order. Every client folder
// with a chat talk still open is run when its seat is due, and its row
// reaches the Account Manager's list. The settling and the sweep are the
// tools' own: no second one.
import { HELD_TO } from "../../../tools/lib/held-to.mjs";
import fs from "node:fs";
import path from "node:path";
import { marketingHeldAlarm, marketingHeldOver }
  from "@payroll/marketing/marketing";
import { clientFolders } from "../../../tools/lib/chat-folder.mjs";
import { hasOpenChat, settleChatTalks }
  from "../../../tools/lib/chat-settle.mjs";
import { openRows } from "../../../tools/lib/held-rows.mjs";
import { sweepHeld } from "../../../tools/lib/held-sweep.mjs";
import type { ProdHost } from "./build";
import { eachClient } from "./each-client";
import { withChatWriter } from "../../../tools/lib/ruling-case.mjs";
import { orderChat } from "./client-profile";
import { inOrderFile, orderFileOf } from "./job-usage";
import { underOrderFile } from "./order-file-lock";

/** `{ ask, config }` as `settleChatTalks` takes them. */
export type ChatSeats = { ask?: unknown; config?: unknown };

const SIX_HOURS = 6 * 3_600_000;

/** A row stored under the old name, with the hours in it, ends where the
 * matter's one row now stands. */
async function closeOld(h: ProdHost, client: string, start: string) {
  const l = await h.ports.store.list(client, "alarm", (a) =>
    a.subject.startsWith(start) && a.matter === undefined && !a.closedAt);
  if (!l.ok) throw new Error(l.message);
  for (const { record } of l.records) {
    await marketingHeldOver(h.ports.store, client, record.subject,
      "told on the matter's one row", h.time.iso());
  }
}

/** The client's order file holds the chat as it is now, at a ruling. */
async function chatOnOrder(h: ProdHost, client: string) {
  const file = orderFileOf(client);
  if (file) {
    await underOrderFile(h.db, client, () => orderChat(h, client, file));
  }
}

async function run(h: ProdHost, client: string, dir: string,
  chat: ChatSeats | undefined) {
  const file = path.join(dir, "order.json");
  // a seat that is refused or says nothing still leaves its talk's row:
  // the rows are swept first, and the failure is said after
  let failed: unknown;
  await withChatWriter(() => chatOnOrder(h, client),
    () => inOrderFile(client, () => settleChatTalks(dir, chat)))
    .catch((e: unknown) => { failed = e; });
  sweepHeld(file, path.basename(dir));
  for (const row of openRows(file, path.basename(dir))) {
    // a hold no seat answers is told again every six hours it lasts
    const again = row.since ? Math.floor((h.time.ms()
      - Date.parse(row.since)) / SIX_HOURS) : undefined;
    const stuck = /switch\.|next try\./.test(row.why) && again !== undefined;
    // one row a matter: a hold that lasts says for how long on that row
    await marketingHeldAlarm(h.ports.store, client,
      `run ${row.order} ${row.matter}`, `client ${client}`,
      `client ${client}: ${row.why}${stuck && again
        ? ` (held ${again * 6} hours)` : ""}`, row.at, "run", HELD_TO,
      undefined, undefined, undefined, row.order, row.matter);
    await closeOld(h, client, `run ${row.order} ${row.matter} held `);
  }
  if (failed) throw failed;
}

export function chatTalkStep(h: ProdHost,
  env: Record<string, string | undefined>, chat: ChatSeats | undefined,
  clients: () => Promise<string[]>) {
  return { id: "chat-talks", agent: "account-manager",
    everyMs: 60_000, run: async () => {
    const root = env["MF_JOBS_ROOT"];
    if (!root) return { open: 0 };
    let open = 0;
    await eachClient(await clients(), async (client) => {
      const file = await h.ports.store.get(client, "client-file", client);
      const number = file.ok ? file.record.number : undefined;
      for (const dir of clientFolders(root, client, number)) {
        if (!fs.existsSync(dir) || !hasOpenChat(dir)) continue;
        open += 1;
        await run(h, client, dir, chat);
      }
    });
    return { open };
  } };
}

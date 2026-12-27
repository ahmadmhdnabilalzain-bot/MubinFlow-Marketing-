// The clock of a chat that has no order (LEDGER 5dp): a client's question
// before any order belongs to no sweep of an order. Every client folder
// with a chat talk still open is run when its seat is due, and its row
// reaches the Account Manager's list. The settling and the sweep are the
// tools' own: no second one.
import fs from "node:fs";
import path from "node:path";
import { marketingHeldAlarm } from "@payroll/marketing/marketing";
import { clientFolders } from "../../../tools/lib/chat-folder.mjs";
import { hasOpenChat, settleChatTalks }
  from "../../../tools/lib/chat-settle.mjs";
import { openRows } from "../../../tools/lib/held-rows.mjs";
import { sweepHeld } from "../../../tools/lib/held-sweep.mjs";
import type { ProdHost } from "./build";
import { eachClient } from "./each-client";

/** `{ ask, config }` as `settleChatTalks` takes them. */
export type ChatSeats = { ask?: unknown; config?: unknown };

const SIX_HOURS = 6 * 3_600_000;

async function run(h: ProdHost, client: string, dir: string,
  chat: ChatSeats | undefined) {
  const file = path.join(dir, "order.json");
  await settleChatTalks(dir, chat);
  sweepHeld(file, path.basename(dir));
  for (const row of openRows(file, path.basename(dir))) {
    // a hold no seat answers is told again every six hours it lasts
    const again = row.since ? Math.floor((h.time.ms()
      - Date.parse(row.since)) / SIX_HOURS) : undefined;
    const stuck = /switch\.|next try\./.test(row.why) && again !== undefined;
    // one alarm a row: told once, however often it is read
    await marketingHeldAlarm(h.ports.store, client,
      // the row's name is the talk's id: a later note raises no second
      `run ${row.order} ${row.matter}${stuck ? ` held ${again}` : ""}`,
      `client ${client}`,
      `client ${client}: ${row.why}`, row.at, "run", undefined, undefined,
      undefined, undefined, row.order);
  }
}

export function chatTalkStep(h: ProdHost,
  env: Record<string, string | undefined>, chat: ChatSeats | undefined,
  clients: () => Promise<string[]>) {
  return { id: "chat-talks", everyMs: 60_000, run: async () => {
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

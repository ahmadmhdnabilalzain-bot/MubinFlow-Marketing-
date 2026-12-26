// The clock of a chat that has no order (LEDGER 5dp): a client's question
// before any order belongs to no sweep of an order. Every client folder
// with a chat talk still open is run when its seat is due, and its row
// reaches the Account Manager's list. The settling and the sweep are the
// tools' own: no second one.
import fs from "node:fs";
import path from "node:path";
import { marketingHeldAlarm } from "@payroll/marketing/marketing";
import { hasOpenChat, settleChatTalks }
  from "../../../tools/lib/chat-settle.mjs";
import { openRows } from "../../../tools/lib/held-rows.mjs";
import { sweepHeld } from "../../../tools/lib/held-sweep.mjs";
import type { ProdHost } from "./build";
import { eachClient } from "./each-client";

/** `{ ask, config }` as `settleChatTalks` takes them. */
export type ChatSeats = { ask?: unknown; config?: unknown };

/** Where a client's chats file: their own folder, and their intake. */
const folders = (root: string, client: string) => {
  const slug = client.toLowerCase().replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return [path.join(root, "clients", client),
    path.join(root, "internal", `INT-intake-${slug || "chat"}`)];
};

async function run(h: ProdHost, client: string, dir: string,
  chat: ChatSeats | undefined) {
  const file = path.join(dir, "order.json");
  await settleChatTalks(dir, chat);
  sweepHeld(file, path.basename(dir));
  for (const row of openRows(file, path.basename(dir))) {
    // one alarm a row: told once, however often it is read
    await marketingHeldAlarm(h.ports.store, client,
      `run ${row.order} ${row.matter} ${row.at}`, `client ${client}`,
      `client ${client}: ${row.why}`, row.at, "run");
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
      for (const dir of folders(root, client)) {
        if (!fs.existsSync(dir) || !hasOpenChat(dir)) continue;
        open += 1;
        await run(h, client, dir, chat);
      }
    });
    return { open };
  } };
}

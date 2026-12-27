// What a machine gave up on and only a person can free: a queued unit held
// for anything but payment, and a mail not sent after its last try. Each is
// one row on the team's list; goOn wakes it, stop ends it for good.
import { releaseHeld } from "@payroll/marketing-queue";
import type { ProdHost } from "./build";
import { heldRow, rowOver } from "./held-row";

const PAYMENT = "payment:";

/** What the team decided on a row: a goOn wakes the work and a stop ends
 * it; words alone are a note, and the row stays open. */
async function decided(h: ProdHost, client: string, subject: string) {
  const got = await h.ports.store.get(client, "alarm",
    `talk-held/${subject}`);
  const row = got.ok ? got.record : undefined;
  if (row?.answer?.reply?.do === "stop") {
    if (!row.closedAt) await rowOver(h, client, subject, "stopped");
    return "stop";
  }
  return row?.answer && !row.closedAt && (row.goOns ?? 0) > 0
    ? "go-on" : "open";
}

/** The book a row is filed in: the host's own where no client is named. */
const bookOf = (h: ProdHost, client: string) =>
  client === "host" ? h.config.holder : client;

async function units(h: ProdHost) {
  const held = await h.db.query("select id, client, kind, held_reason from "
    + "queue_units where state = 'held' and coalesce(held_reason, '') "
    + "not like $1 order by seq", [`${PAYMENT}%`]);
  for (const u of held.rows) {
    const id = String(u.id), client = bookOf(h, String(u.client));
    const subject = `queue-unit ${id}`;
    const said = await decided(h, client, subject);
    if (said === "stop") continue;
    if (said === "go-on") {
      await releaseHeld(h.db, h.time.ms, id);
      await rowOver(h, client, subject, "let go on");
      continue;
    }
    await heldRow(h, client, subject, "a piece of work is held",
      `${u.kind} is held:`, String(u.held_reason ?? "no reason given"));
  }
}

async function mails(h: ProdHost) {
  const failed = await h.db.query("select key from host_kv where area = "
    + "'mail-done' and value = 'failed' order by key");
  for (const r of failed.rows) {
    const id = String(r.key), subject = `mail-failed ${id}`;
    const said = await decided(h, h.config.holder, subject);
    if (said === "stop") continue;
    if (said === "go-on") {
      await h.db.query("delete from host_kv where (area = 'mail-done' and "
        + "key = $1) or (area = 'mail-try' and key like $2)",
      [id, `${id}/%`]);
      await rowOver(h, h.config.holder, subject, "sent again");
      continue;
    }
    await heldRow(h, h.config.holder, subject, "an email was not sent",
      `mail ${id} was given up:`, "it did not go after its last try");
  }
}

export async function heldDoors(h: ProdHost): Promise<void> {
  await units(h);
  await mails(h);
}

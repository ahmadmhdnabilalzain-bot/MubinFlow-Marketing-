// The receiver's housekeeping, run with the mail sender: the digests, the
// copy of each mailed enquiry removed, and what was given up. A send
// whose outcome is unknown is never repeated; a refused one gets a few
// rounds; the team hears of it once a day for each site.
import { digestForms } from "./form-digest";
import {
  addressOf, bump, forgetCounts, tellTeam, uaeDay, type Keeping,
} from "./form-overflow";
import {
  dropEnquiry, endedEnquiries, enquiryRow, enquiryUncertain,
  forgetSendMarks, queueTeamAlert, readdressEnquiry, retryEnquiry,
} from "./runner-outbox";

/** Rounds of tries a refused enquiry gets, the first included. */
export const ROUNDS = 3;
const STOPPED = "form-stopped";
const MARK_DAYS = 30;

async function stopped(h: Keeping, key: string): Promise<boolean> {
  const r = await h.db.query("select 1 from host_kv where area = $1 and "
    + "key = $2", [STOPPED, key]);
  return r.rows.length > 0;
}

async function alert(h: Keeping, key: string, client: string,
  team: string | undefined, why: string): Promise<void> {
  const site = key.split("/")[1]!, day = uaeDay(h.time.ms());
  const text = `Website enquiries of ${site} could not be e-mailed. ${why} `
    + "They are kept. Check the client's address and the mail settings.";
  // the row is the web developer's (form-overflow): the site's forms and
  // where they send are wired by that agent
  await tellTeam(h, client, "form-unsent", `${site}/${day}`, text);
  if (team) await queueTeamAlert(h.db, { id: `form-unsent/${site}/${day}`,
    to: team, subject: "A website enquiry could not be e-mailed", text },
  h.time.iso());
}

/** An enquiry the sender gave up on: another round, or left and told. */
async function givenUp(h: Keeping, key: string,
  team: string | undefined): Promise<boolean> {
  if (await stopped(h, key)) return false;
  const row = await enquiryRow(h.db, key);
  if (!row) return false;
  const uncertain = await enquiryUncertain(h.db, key);
  const round = uncertain ? ROUNDS : await bump(h, `round/${key}`);
  await alert(h, key, row.client, team, uncertain
    ? "One may or may not have gone, so it is not sent again."
    : "The mail provider refused.");
  if (round >= ROUNDS) {
    await h.db.query("insert into host_kv values ($1, $2, '1', $3) on "
      + "conflict (area, key) do nothing", [STOPPED, key, h.time.iso()]);
    return false;
  }
  await readdressEnquiry(h.db, key,
    await addressOf(h, row.client, row.to));
  await retryEnquiry(h.db, key);
  return true;
}

export async function tidyForms(h: Keeping, team: string | undefined):
  Promise<{ removed: number; requeued: number }> {
  const before = (ms: number) => new Date(h.time.ms() - ms).toISOString();
  const ended = await endedEnquiries(h.db, before(3_600_000));
  const out = { removed: 0, requeued: 0 };
  await digestForms(h);
  await forgetCounts(h);
  await forgetSendMarks(h.db, before(MARK_DAYS * 86_400_000));
  for (const { key, sent } of ended) {
    if (sent) {
      await dropEnquiry(h.db, key);
      out.removed += 1;
    } else if (await givenUp(h, key, team)) out.requeued += 1;
  }
  return out;
}

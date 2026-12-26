// Words a client types on a page where no agent declares what they say of
// a picture still count: a refusal of theirs holds it.
import { marketingHeardWords } from "@payroll/marketing/marketing";
import { kit } from "./host";
import { secondSeat } from "./second-seat";

export async function heard(client: string | null | undefined,
  page: string, words: string): Promise<void> {
  if (!client || !words.trim()) return;
  const { ports } = await kit();
  await marketingHeardWords({ ...ports, second: await secondSeat() },
    client, `page/${page}`, new Date().toISOString(), words);
}

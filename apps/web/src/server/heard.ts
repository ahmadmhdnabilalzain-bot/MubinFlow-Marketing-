// Words a client types on a page where no agent declares what they say of
// a picture still count: a refusal of theirs holds it.
import { marketingHeardWords } from "@payroll/marketing/marketing";
import { kit } from "./host";

export async function heard(client: string | null | undefined,
  page: string, words: string): Promise<void> {
  if (!client || !words.trim()) return;
  await marketingHeardWords((await kit()).ports, client, `page/${page}`,
    new Date().toISOString(), words);
}

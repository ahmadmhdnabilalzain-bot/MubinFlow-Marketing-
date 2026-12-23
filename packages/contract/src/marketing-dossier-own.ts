// Which lines of a chat are the client's own to file (LEDGER 4zq). With
// a file, a page or research in hand the agent also answers from that,
// and what it says of them is filed from the source already (or is
// nobody's say): filed again as the client's words it would outlive
// the source they remove.
import { marketingWords } from "./marketing-dossier-words.ts";

export type MarketingDossierChatSaid = {
  turns?: readonly { from: string; text: string; at?: string }[] | undefined;
  uploads?: readonly unknown[] | undefined;
  study?: unknown; research?: unknown;
};

const ADDRESS = /https?:\/\/|\bwww\.|[a-z0-9]\.(ae|com|net|org)\b/i;

const contentOf = (t: string) => marketingWords(t).split(" ")
  .filter((w) => w.length > 3);

// what the client typed. An upload's turns (their words, then the notes
// of the files, a long note in several) share one moment: from the first
// note on, they are the files' words
function typed(turns: NonNullable<MarketingDossierChatSaid["turns"]>) {
  const noted = new Set<string | undefined>();
  return turns.filter((t) => {
    if (t.text.startsWith("[the client uploaded ")) noted.add(t.at);
    return t.from === "client" && !noted.has(t.at);
  });
}

/** With no material in the chat every line is theirs; else a line counts
 * when half its words are in what they typed. */
export function marketingDossierOwnWords(c: MarketingDossierChatSaid):
(say: string) => boolean {
  if (!c.turns) return () => true;
  const own = typed(c.turns);
  const material = (c.uploads?.length ?? 0) > 0 || Boolean(c.study)
    || Boolean(c.research) || own.some((t) => ADDRESS.test(t.text));
  if (!material) return () => true;
  const said = new Set(contentOf(own.map((t) => t.text).join(" ")));
  return (say) => {
    const words = contentOf(say);
    return words.filter((w) => said.has(w)).length * 2 >= words.length;
  };
}

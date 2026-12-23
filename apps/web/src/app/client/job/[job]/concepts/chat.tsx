import { getTranslations } from "next-intl/server";
import { Button, Textarea } from "../../../../../components/app";
import type { ConceptChatView } from
  "../../../../../server/data/mine-concept-chat";
import { sayAction } from "./actions";
import { WordGuard }
  from "../../../../../components/client/word-guard";

/** The chat about the concepts (LEDGER 4rq): the account manager asks
 * what is missing and, after the client's yes, adjusts one concept. No
 * boxes in boxes: lines, a hairline, and the one field. */
export async function ConceptChat({ job, chat, canSay }: { job: string;
  chat: ConceptChatView; canSay: boolean }) {
  const t = await getTranslations("appConceptChat");
  return <section className="mt-10 max-w-xl border-t border-app-line pt-6"
    data-testid="concept-chat" aria-labelledby="cc-title">
    <h2 id="cc-title" className="app-t-h3">{t("title")}</h2>
    <p className="app-t-small mt-1">{t("lead")}</p>
    <ol className="mt-4 grid gap-3" data-testid="concept-turns">
      {chat.turns.map((x, i) => <li key={i}>
        <span className="app-t-caption block">{x.from === "agent"
          ? t("agent") : t("you")}</span>
        <p dir="auto" className="app-t-body whitespace-pre-line">
          {x.text}</p></li>)}
    </ol>
    {chat.pending ? <p className="app-t-small mt-3"
      data-testid="concept-pending">{t("pending")}</p> : null}
    {canSay ? <form action={sayAction} className="mt-4 grid gap-2">
      <input type="hidden" name="job" value={job} />
      <label htmlFor="cc-text" className="app-t-label">{t("say")}</label>
      <WordGuard kind="chat">
        <Textarea id="cc-text" name="text" dir="auto" rows={3}
          required />
      </WordGuard>
      <Button type="submit" variant="secondary" data-testid="concept-say">
        {t("send")}</Button>
    </form> : null}
  </section>;
}

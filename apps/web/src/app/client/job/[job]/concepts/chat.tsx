import { getLocale, getTranslations } from "next-intl/server";
import { LiveTalk } from "../../../../../components/client/live-talk";
import { SentFiles }
  from "../../../../../components/client/sent-files";
import type { ConceptChatView } from
  "../../../../../server/data/mine-concept-chat";
import type { DeskView } from "../../../../../server/chat-desk";

/** The chat about the concepts (LEDGER 4rq): the account manager asks
 * what is missing and, after the client's yes, adjusts one concept. No
 * boxes in boxes: lines, a hairline, and the one field. */
export async function ConceptChat({ job, order, chat, canSay, live }: {
  job: string; order: string; chat: ConceptChatView; canSay: boolean;
  live: DeskView }) {
  const t = await getTranslations("appConceptChat");
  const lang = (await getLocale()) === "ar" ? "ar" : "en";
  return <section className="mt-10 max-w-xl border-t border-app-line pt-6"
    data-testid="concept-chat" aria-labelledby="cc-title">
    <h2 id="cc-title" className="app-t-h3">{t("title")}</h2>
    <p className="app-t-small mt-1">{t("lead")}</p>
    <ol className="mt-4 grid gap-3" data-testid="concept-turns">
      {chat.turns.map((x, i) => <li key={i}>
        <span className="app-t-caption block">{x.from === "agent"
          ? t("agent") : t("you")}</span>
        <p dir="auto" className="app-t-body whitespace-pre-line">
          {x.text}</p>
        <SentFiles names={x.files} /></li>)}
    </ol>
    {chat.pending ? <p className="app-t-small mt-3"
      data-testid="concept-pending">{t("pending")}</p> : null}
    <div className="mt-4">
      <LiveTalk talk={`concept:${job}:${order}`} first={live} page={lang}
        compose={canSay} button={t("send")} field={{ label: t("say"),
          inputId: "cc-text", sendTestId: "concept-say" }} />
    </div>
  </section>;
}

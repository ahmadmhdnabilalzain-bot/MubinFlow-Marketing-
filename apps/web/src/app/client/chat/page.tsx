import { getTranslations } from "next-intl/server";
import { Notice } from "../../../components/client/notice";
import { Area } from "../../../components/client/form";
import { Button } from "../../../components/ui/button";
import { Bot, MessagesSquare, Paperclip } from "lucide-react";
import { Empty } from "../../../components/states/empty";
import { Card } from "../../../components/ui/card";
import { ScreenHero } from "../../../components/ui/hero";
import { pageTitle } from "../../../lib/page-title";
import { viewChat } from "../../../server/chat";
import { requireClientPerson } from "../../../server/seat";
import { signupWorld } from "../../../server/signup";
import {
  confirmChat, handOverChat, sendChat, startChat, uploadChat,
} from "./actions";

export const generateMetadata = pageTitle("clientChat");

export default async function Chat({ searchParams }: {
  searchParams: Promise<Record<string, string | undefined>> }) {
  const seat = await requireClientPerson();
  const q = await searchParams;
  const t = await getTranslations("me.chat");
  const view = await viewChat(seat.client);
  const orders = await (await signupWorld()).book.orders(seat.client);
  const website = orders.filter((o) => o.service === "website").at(-1);
  return <div className="stagger mx-auto max-w-3xl">
    <ScreenHero art="ribbon" title={t("title")} lead={t("lead")} />
    <Notice q={q} />
    {!view ? (website ? <Card data-testid="chat-none">
      <form action={startChat} className="grid gap-3">
        <input type="hidden" name="order" value={website.id} />
        <p>{t("begin")}</p>
        <Button type="submit">{t("start")}</Button>
      </form></Card> : <Empty Icon={MessagesSquare} testId="chat-none"
      title={t("noOrderTitle")} lead={t("noOrder")} />)
      : <div className="grid gap-3">
      <ol className="grid gap-5" data-testid="chat-turns">
        {view.turns.map((x, i) => {
          const agent = x.from === "agent";
          return <li key={i} className={"flex items-end gap-2.5 "
            + (agent ? "me-8 sm:me-16" : "ms-8 flex-row-reverse sm:ms-16")}>
            <span aria-hidden className={"grid size-8 shrink-0 "
              + "place-items-center rounded-full text-xs font-semibold "
              + (agent ? "chip" : "bg-ink text-paper")}>
              {agent ? <Bot size={16} /> : t("you").slice(0, 1)}</span>
            <div className={"flex min-w-0 flex-col gap-1 "
              + (agent ? "items-start" : "items-end")}>
              <span className="text-xs font-medium text-ink-3">
                {agent ? t("agent") : t("you")}</span>
              <p dir="auto" className={"max-w-full whitespace-pre-line "
                + "rounded-3xl px-4 py-3 shadow-sm "
                + (agent ? "rounded-es-lg surface"
                  : "rounded-ee-lg bg-accent text-accent-ink")}>
                {x.text}</p></div>
          </li>;
        })}
      </ol>
      {view.status === "open" ? <Card className="grid gap-3 p-3">
        <form action={sendChat} className="grid gap-2">
          <Area name="text" dir="auto" maxLength={2000} required
            aria-label={t("say")} placeholder={t("say")} />
          <Button type="submit">{t("send")}</Button>
        </form>
        <details className="border-t border-line pt-3">
          <summary className={"flex min-h-11 cursor-pointer items-center "
            + "gap-2 text-sm font-medium text-accent"}>
            <Paperclip size={16} aria-hidden />{t("attach")}</summary>
          <form action={uploadChat} className="mt-2 grid gap-2">
            <input type="file" name="files" multiple
              aria-label={t("files")} className="min-h-11 text-sm" />
            <Area name="text" dir="auto" maxLength={1500}
              aria-label={t("say")} />
            <Button type="submit">{t("upload")}</Button>
          </form>
        </details></Card> : null}
      {view.status === "open" && view.ready ? <form action={confirmChat}>
        <Button type="submit" data-testid="confirm">{t("confirm")}
        </Button></form> : null}
      {view.status === "confirmed" ? <form action={handOverChat}>
        <Button type="submit" data-testid="hand-over">{t("handOver")}
        </Button></form> : null}
      {view.status === "handed-over" ? <p role="status"
        data-testid="chat-done">{t("done")}</p> : null}
    </div>}
  </div>;
}

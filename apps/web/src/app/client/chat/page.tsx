import { getLocale, getTranslations } from "next-intl/server";
import { MARKETING_ROUNDS_TEXT } from "@payroll/contract";
import { Notice } from "../../../components/client/notice";
import { Area, Input } from "../../../components/client/form";
import { Button } from "../../../components/ui/button";
import { Bot, MessagesSquare, Paperclip } from "lucide-react";
import { Empty } from "../../../components/states/empty";
import { Card } from "../../../components/ui/card";
import { pageTitle } from "../../../lib/page-title";
import { viewChat } from "../../../server/chat";
import { requireClientPerson } from "../../../server/seat";
import { signupWorld } from "../../../server/signup";
import {
  approveChat, confirmChat, handOverChat, sendChat, startChat, uploadChat,
} from "./actions";

export const generateMetadata = pageTitle("clientChat");

export default async function Chat({ searchParams }: {
  searchParams: Promise<Record<string, string | undefined>> }) {
  const seat = await requireClientPerson();
  const q = await searchParams;
  const t = await getTranslations("me.chat");
  const lang = (await getLocale()) === "ar" ? "ar" : "en";
  const view = await viewChat(seat.client);
  const orders = await (await signupWorld()).book.orders(seat.client);
  const website = orders.filter((o) => o.service === "website").at(-1);
  return <div className="rise">
    <h1 className="text-3xl font-semibold tracking-tight">{t("title")}</h1>
    <p className="mt-1 text-ink-2">{t("lead")}</p>
    <div className="mt-4"><Notice q={q} /></div>
    {!view ? (website ? <Card data-testid="chat-none">
      <form action={startChat} className="grid gap-3">
        <input type="hidden" name="order" value={website.id} />
        <p>{t("begin")}</p>
        <Button type="submit">{t("start")}</Button>
      </form></Card> : <Empty Icon={MessagesSquare} testId="chat-none"
      title={t("noOrderTitle")} lead={t("noOrder")} />)
      : <div className="grid gap-3">
      <ol className="grid gap-3" data-testid="chat-turns">
        {view.turns.map((x, i) => {
          const agent = x.from === "agent";
          return <li key={i} className={"flex flex-col gap-1 "
            + (agent ? "me-10 items-start" : "ms-10 items-end")}>
            <span className={"flex items-center gap-1.5 text-xs "
              + "font-medium text-ink-3"}>
              {agent ? <Bot size={14} aria-hidden /> : null}
              {agent ? t("agent") : t("you")}</span>
            <p dir="auto" className={"max-w-full whitespace-pre-line "
              + "rounded-2xl px-4 py-3 "
              + (agent ? "rounded-ss-md bg-wash"
                : "rounded-se-md bg-accent-wash")}>{x.text}</p>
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
      {view.status === "open" && view.ready ? <form action={approveChat}>
        <Button type="submit" data-testid="approve">{t("approve")}
        </Button></form> : null}
      {view.status === "open" && view.ready ? <form action={confirmChat}
        className="grid gap-2">
        <p className="text-sm text-ink-2" data-testid="rounds-included">
          {MARKETING_ROUNDS_TEXT.included[lang]}</p>
        <Input name="text" dir="auto" maxLength={40} required
          autoComplete="off" aria-label={t("confirmWord")}
          placeholder={t("confirmWord")} />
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

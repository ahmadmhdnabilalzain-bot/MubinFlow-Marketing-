import { getLocale, getTranslations } from "next-intl/server";
import { MARKETING_ROUNDS_TEXT } from "@payroll/contract";
import { MessagesSquare, Paperclip } from "lucide-react";
import { Notice } from "../../../components/client/notice";
import { openQuestionFor } from "../../../server/open-question";
import { PieceReview, type ReviewWords }
  from "../../../components/client/piece-review";
import { Thread } from "../../../components/client/thread";
import { kindWords, uiWords } from "../../../lib/social-words";
import { day as dayOf } from "../../../lib/format";
import { pieceOf } from "../../../server/social-view";
import {
  Badge, Button, Card, EmptyState, Input, Textarea,
} from "../../../components/app";
import { JobScene } from "../../../components/client/job-scene";
import { sceneCard } from "../../../server/data/mine-scene";
import { withBase } from "../../../lib/base-path";
import { pageTitle } from "../../../lib/page-title";
import { markThreadRead, threadOf } from "../../../server/data/mine-thread";
import { requireClientPerson } from "../../../server/seat";
import { signupWorld } from "../../../server/signup";
import Link from "next/link";
import { SERVICE_CHATS, serviceChat } from
  "../../../lib/service-chats";
import { appLine } from "../../../lib/app-lines";
import { filedForm, SOCIAL_SERVICE } from
  "../../../server/data/social-form-write";
import {
  approveChat, approvePiece, commentPiece, confirmChat, handOverChat,
  sendThread, startChat,
} from "./actions";
import { LiveTalk } from "../../../components/client/live-talk";
import { TalkFiles } from "../../../components/client/talk-files";
import { KeptForm } from "../../../components/client/kept-form";
import { SureForm } from "../../../components/client/sure-form";
import {
  approvePieceTalk, approveTalk, commentPieceTalk, confirmTalk,
  handOverTalk, threadTalk,
} from "../talk/actions";
import { TALK_WORDS } from "../../../lib/talk-words";
import { desk, placed } from "../../../server/chat-desk-host";
import { WordGuard }
  from "../../../components/client/word-guard";

export const generateMetadata = pageTitle("clientChat");

export default async function Messages({ searchParams }: {
  searchParams: Promise<Record<string, string | undefined>> }) {
  const seat = await requireClientPerson();
  const q = await searchParams;
  const asked = serviceChat(q["service"] ?? "website");
  if (asked && !asked.launch) return <SoonService id={asked.id} />;
  // the intake set (and the order's service) this chat is for
  const sid = asked?.intake ?? "website";
  const t = await getTranslations("me.thread");
  const c = await getTranslations("me.chat");
  const sv = await getTranslations("appServiceChat");
  const lang = (await getLocale()) === "ar" ? "ar" : "en";
  const chats = await desk();
  const r = await threadOf(seat, seat.client, sid,
    (talk) => chats.asides(seat.client, talk));
  const th = r.ok ? r.value : null;
  const teamQ = await openQuestionFor(seat, seat.client);
  // what was unread is shown as new now, and is read from here on
  if (th && th.unread > 0) await markThreadRead(seat, seat.client);
  const orders = await (await signupWorld()).book.orders(seat.client);
  const website = orders
    .filter((o) => o.service === sid && !o.replacedBy).at(-1);
  // a content order files its form (SOC-17) before its chat opens
  const form = sid === SOCIAL_SERVICE && website
    ? await filedForm(seat, website.id) : null;
  const needsForm = website !== undefined && form !== null
    && !(form.ok && form.value !== undefined);
  const svcField = <input type="hidden" name="service" value={sid} />;
  const labels = { kind: { ...(t.raw("kind") as Record<string, string>),
    ...kindWords(lang), thread: t("thread") }, open: uiWords(lang)["open"]!,
  from: t.raw("from") as Record<string, string>,
  fresh: t("new"), download: t("download"),
  meta: (name: string, size: string) => t("downloadMeta", { name, size }),
  job: (job: string) => t("job", { job }) };
  const intake = th?.intake;
  const [order, pid] = (q["piece"] ?? "").split("/");
  const shown = order && pid ? await pieceOf(seat, seat.client, order,
    pid) : null;
  // the delivered scene's own chat, beside the adjustment chat
  // the talk a reply goes to now, and what the desk holds of it
  const talk = th?.reply?.chat === "intake" ? sid
    : th?.reply?.chat === "adjust" ? `adjust:${th.reply.job}` : null;
  const live = await chats.view(seat.client, sid);
  const shownLive = talk && talk !== sid
    ? await chats.view(seat.client, talk) : live;
  const said = th?.entries.filter((e) => e.from === "you").at(-1)
    ?.text[lang];
  const sceneJob = th?.reply?.chat === "adjust" ? th.reply.job : null;
  const scene = sceneJob
    ? await sceneCard(seat, seat.client, sceneJob) : null;
  const sceneTurns = scene?.ok && sceneJob
    ? await placed(seat.client, `scene:${sceneJob}`, scene.value.turns)
    : [];
  const sceneLive = sceneJob
    ? await chats.view(seat.client, `scene:${sceneJob}`) : undefined;
  return <div className="rise">
    <h1 className="app-t-h1 flex flex-wrap items-center gap-3">
      {t("title")}
      {th && th.unread > 0 ? <Badge tone="mark" data-testid="unread">
        {t("newCount", { n: th.unread })}</Badge> : null}</h1>
    <p className="app-t-lead mt-1">{t("lead")}</p>
    <nav aria-label={sv("nav")} className="mt-3 flex flex-wrap gap-2"
      data-testid="service-links">
      {SERVICE_CHATS.filter((x) => x.launch && x.route).map((x) =>
        <Link key={x.id} href={x.route!} className={"app-focus "
          + "inline-flex min-h-11 items-center rounded-full px-3 "
          + "app-t-small " + (x.id === (asked?.id ?? "website")
            ? "bg-app-sunken font-medium" : "")}
        aria-current={x.id === (asked?.id ?? "website") ? "page"
          : undefined}>{shortName(x.name[lang])}</Link>)}
    </nav>
    <div className="mt-4"><Notice q={q.e === "new-order" ? {} : q} />
    </div>
    <div className="grid gap-4">
      {shown?.ok ? <PieceReview piece={shown.value} order={order!}
        words={uiWords(lang, dayOf(lang, shown.value.day)) as ReviewWords}
        picture={withBase(`/client/messages/piece/${encodeURIComponent(
          order!)}/${encodeURIComponent(pid!)}`)} approve={approvePiece}
        comment={commentPiece} approveSend={approvePieceTalk}
        commentSend={commentPieceTalk} talk={TALK_WORDS[lang]} /> : null}
      {th && th.entries.length > 0
        ? <Thread entries={th.entries} lang={lang} t={labels} />
        : !website ? <EmptyState icon={<MessagesSquare size={20} />}
          title={t("emptyTitle")} body={t("empty")} /> : null}
      {!intake && website && needsForm ? <Card data-testid="chat-form">
        <p>{c("begin", { name: shortName(asked?.name[lang] ?? "") })}</p>
        <Button asChild className="mt-3"><Link data-testid="form-link"
          href={`/start/social?order=${encodeURIComponent(website.id)}`}>
          {appLine("app-start-social", "set-up-your-content", lang)}
        </Link></Button></Card> : null}
      {!intake && website && !needsForm ? <Card data-testid="chat-none"
        className="grid gap-3">
        <p>{c("begin", { name: shortName(asked?.name[lang]
          ?? "") })}</p>
        {live.busy ? null : <form action={startChat} className="grid">
          {svcField}
          <input type="hidden" name="order" value={website.id} />
          <Button type="submit">{c("start")}</Button></form>}
        <LiveTalk talk={sid} first={live} page={lang} compose={false} />
      </Card> : null}
      {teamQ ? <Card className="grid gap-3 p-3" data-testid="question">
        <p lang="en" dir="auto" className="font-medium">
          {teamQ.brief ? appLine("app-logo", "brief-title", lang)
            : appLine("app-client-chat", "team-question", lang)}</p>
        {teamQ.ask ? <p dir="auto" lang={ARABIC.test(teamQ.ask) ? "ar"
          : "en"} className="whitespace-pre-line">{teamQ.ask}</p> : null}
        {teamQ.brief ? <p lang="en" dir="auto" className="app-t-small">
          {appLine("app-logo", "brief-yes", lang)}</p> : null}
        {q.e === "new-order" ? <p role="alert" data-testid="new-order"
          lang="en" dir="auto" className="text-app-bad">
          {appLine("app-client-chat", "new-order", lang)}{" "}
          <Link href="/start" className="underline">
            {appLine("app-client-chat", "new-order-link", lang)}
          </Link></p> : null}
        <KeptForm id={`question:${teamQ.job}`} words={TALK_WORDS[lang]}
          button={t("sendIntake")} send={threadTalk} action={sendThread}
          className="grid gap-2">{svcField}
          <input type="hidden" name="chat" value="facts" />
          <input type="hidden" name="job" value={teamQ.job} />
          <WordGuard kind="chat">
            <Textarea name="text" dir="auto" required
              aria-label={t("say")} placeholder={t("say")} />
          </WordGuard>
        </KeptForm></Card> : null}
      {intake && talk !== sid ? <LiveTalk talk={sid} first={live}
        page={lang} compose={false} /> : null}
      {th?.reply ? <Card className="grid gap-3 p-3" data-testid="reply">
        {talk ? <LiveTalk key={talk} talk={talk} first={shownLive}
          page={lang} lastWords={said} compose
          button={th.reply.chat !== "adjust" ? t("sendIntake")
            : t("sendAdjust", { job: th.reply.job })} />
          : <KeptForm id={`reply:${th.reply.chat}:${th.reply.job ?? ""}`}
            words={TALK_WORDS[lang]} button={t("sendIntake")}
            send={threadTalk} action={sendThread}
            className="grid gap-2">{svcField}
            <input type="hidden" name="chat" value={th.reply.chat} />
            <input type="hidden" name="job" value={th.reply.job ?? ""} />
            <WordGuard kind="chat">
              <Textarea name="text" dir="auto" required
                aria-label={t("say")} placeholder={t("say")} />
            </WordGuard>
          </KeptForm>}
        {th.reply.chat === "readback" ? <form action={sendThread}>
          {svcField}
          <input type="hidden" name="chat" value="readback" />
          <input type="hidden" name="job" value={th.reply.job} />
          <input type="hidden" name="text" value="Confirmed" />
          <Button type="submit">{t("confirmPage")}</Button>
        </form> : null}
        {th.reply.chat === "intake" ? <details
          className="border-t border-app-line pt-3">
          <summary className={"flex min-h-11 cursor-pointer items-center "
            + "gap-2 text-sm font-medium"}>
            <Paperclip size={16} aria-hidden />{c("attach")}</summary>
          <TalkFiles talk={sid} words={TALK_WORDS[lang]} labels={{
            files: c("files"), say: c("say"), upload: c("upload") }} />
        </details> : null}</Card>
        : th && th.entries.length > 0 && !teamQ ? <p className="app-t-small"
          data-testid="no-reply">{t("noReply")}</p> : null}
      {scene?.ok && sceneJob ? <JobScene job={sceneJob}
        card={{ ...scene.value, turns: sceneTurns }} lang={lang}
        live={sceneLive} /> : null}
      {intake?.status === "open" && intake.ready ? <>
        <SureForm send={approveTalk} action={approveChat}
          again={TALK_WORDS[lang].pressAgain} button={c("approve")}
          testId="approve">{svcField}</SureForm>
        <KeptForm id={`confirm:${sid}`} words={TALK_WORDS[lang]}
          button={c("confirm")} send={confirmTalk} action={confirmChat}
          testId="confirm" className="grid gap-2">{svcField}
          <p className="app-t-small" data-testid="rounds-included">
            {MARKETING_ROUNDS_TEXT.included[lang]}</p>
          <Input name="text" dir="auto" maxLength={40} required
            autoComplete="off" aria-label={c("confirmWord")}
            placeholder={c("confirmWord")} />
        </KeptForm></> : null}
      {intake?.status === "confirmed" ? <SureForm send={handOverTalk}
        action={handOverChat} again={TALK_WORDS[lang].pressAgain}
        button={c("handOver")} testId="hand-over">{svcField}
      </SureForm> : null}
      {intake?.status === "handed-over" ? <p role="status"
        data-testid="chat-done" dir="auto">{appLine("app-client-chat",
          "answers-in", lang)}</p> : null}
    </div>
  </div>;
}

const ARABIC = /\p{Script=Arabic}/u;

/** A service no client can order yet: said plainly, with a way back. */
async function SoonService({ id }: { id: string }) {
  const t = await getTranslations("appServiceChat");
  const lang = (await getLocale()) === "ar" ? "ar" : "en";
  const name = serviceChat(id)!.name[lang];
  return <div className="rise" data-testid="service-soon">
    <h1 className="app-t-h1">{name}</h1>
    <EmptyState className="mt-6" icon={<MessagesSquare size={20} />}
      title={t("soonTitle")} body={t("soon", { name })} />
  </div>;
}

/** The name before its parenthesis, for a short link. */
const shortName = (n: string) => n.replace(/\s*[(（].*$/, "");

"use client";
// The live end of a chat (LEDGER 5bz): what was just said, the honest
// waiting sign and the box to write in. It never reloads the page and
// never wipes what is being typed.
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Locale } from "../../i18n/config";
import { talkLang, TALK_WORDS } from "../../lib/talk-words";
import { cookiePath, withBase } from "../../lib/base-path";
import type { DeskView, Extra } from "../../server/chat-desk";
import { TalkComposer, type Sent } from "./talk-composer";
import { useTalk } from "./talk-poll";
import { TalkRefresh } from "./talk-refresh";

const BACK = "mf_back";

function Bubble({ from, name, text }: { from: "client" | "agent";
  name: string; text: string }) {
  const agent = from === "agent";
  return <li data-testid="talk-entry" data-from={from}
    className={"flex flex-col gap-1 " + (agent ? "me-8 items-start"
      : "ms-8 items-end")}>
    <span className="app-t-caption">{name}</span>
    <p dir="auto" className={"max-w-full whitespace-pre-line px-4 py-3 "
      + "app-t-body rounded-app-card "
      + (agent ? "rounded-ss-md bg-app-sunken"
        : "rounded-se-md bg-app-mark-wash")}>{text}</p>
  </li>;
}

/** Calm: three small dots and one true sentence, read out politely. */
function Waiting({ text, lang }: { text: string | null; lang: Locale }) {
  return <p role="status" aria-live="polite" lang={lang}
    dir={lang === "ar" ? "rtl" : "ltr"} data-testid="talk-waiting"
    className="app-t-small me-8 flex items-center gap-2">
    {text ? <>
      <span aria-hidden className="flex gap-1">{[0, 1, 2].map((i) =>
        <span key={i} style={{ animationDelay: `${i * 200}ms` }}
          className={"size-1.5 animate-pulse rounded-full bg-app-text-2 "
            + "motion-reduce:animate-none"} />)}</span>
      {text}</> : null}
  </p>;
}

function SignedOut({ lang }: { lang: Locale }) {
  const w = TALK_WORDS[lang];
  useEffect(() => {
    const here = window.location.pathname + window.location.search;
    document.cookie = `${BACK}=${encodeURIComponent(here)}; path=${
      cookiePath()}; max-age=86400; samesite=lax`;
  }, []);
  return <p role="alert" className="app-t-small" data-testid="signed-out">
    {w.signedOut} <Link href="/sign-in" className="underline">
      {w.signIn}</Link></p>;
}

export function LiveTalk({ talk, first, page, lastWords, compose, button,
  initial, field }:
  { talk: string; first: DeskView; page: Locale;
    /** The client's latest words on the record, for its language. */
    lastWords?: string | undefined; compose: boolean;
    button?: string | undefined; initial?: string | undefined;
    field?: { label: string; inputId: string;
      sendTestId?: string } | undefined }) {
  const { view, link, read, changed } = useTalk(talk, first);
  const [going, setGoing] = useState<Sent | null>(null);
  useEffect(() => {
    document.cookie = `${BACK}=; path=${cookiePath()}; max-age=0`;
  }, []);
  const mine = view.extras.filter((e) => e.from === "client").at(-1);
  const lang = talkLang(going?.text ?? mine?.text ?? lastWords, page);
  const w = TALK_WORDS[lang];
  const said = (e: Extra) => !e.code ? e.text : e.code === "refused"
    ? [TALK_WORDS[lang].line.refused, e.said].filter(Boolean).join(" ")
    : [w.line[e.code], e.step && e.code !== "secret" ? w.step[e.step]
      : ""].filter(Boolean).join(" ");
  const unseen = going && !view.extras.some((e) => e.id === going.id);
  const waiting = (view.busy && !view.quiet) || going
    ? view.step ? w.step[view.step] : w.seen : null;
  return <div className="grid gap-3" data-testid="live-talk">
    {changed > 0 ? <TalkRefresh key={changed} /> : null}
    {view.extras.length > 0 || unseen
      ? <ol className="m-0 grid list-none gap-3 p-0">
        {view.extras.map((e) => <Bubble key={e.id} from={e.from}
          name={e.from === "agent" ? w.us : w.you} text={said(e)} />)}
        {unseen ? <Bubble from="client" name={w.you} text={going.text} />
          : null}</ol> : null}
    <Waiting text={waiting} lang={lang} />
    {link === "offline" ? <p role="status" className="app-t-small"
      data-testid="offline">{w.offline}</p> : null}
    {link === "signed-out" ? <SignedOut lang={page} /> : null}
    {compose ? <TalkComposer talk={talk} words={TALK_WORDS[page]}
      button={button} initial={initial} {...field} onSending={setGoing}
      onSent={read} /> : null}
  </div>;
}

/** Sending what a visitor typed. "Sent" is said only after the server
 * said yes; anything else keeps the words and asks to try again. */
import { useRef, useState, type FormEvent } from "react";
import { useMarketing } from "./context";

/** The server's yes: `true`, or a response with `ok`. */
export type MarketingAnswer = boolean | { ok: boolean };
export type MarketingSend<T> = (data: T) =>
  MarketingAnswer | Promise<MarketingAnswer>;
export type MarketingSendState = "idle" | "busy" | "sent" | "failed";

const PATIENCE_MS = 30000;

const isYes = (a: MarketingAnswer | undefined): boolean =>
  a === true || (typeof a === "object" && a?.ok === true);

/** The answer, or "no" after a long wait. A yes that comes after the
 * wait is still handed to `late`. */
async function answerOf<T>(on: MarketingSend<T> | undefined, data: T,
  late: () => void): Promise<boolean> {
  if (!on) return false;
  const real = new Promise<MarketingAnswer>((done) => done(on(data)))
    .then(isYes, () => false);
  let timer: ReturnType<typeof setTimeout> | undefined;
  const slow = new Promise<null>((done) => {
    timer = setTimeout(() => done(null), PATIENCE_MS); });
  const first = await Promise.race([real, slow]);
  clearTimeout(timer);
  if (first === null) void real.then((yes) => { if (yes) late(); });
  return first === true;
}

/** One send at a time. `reset` forgets the last answer; while a send is
 * open it does nothing, so it never allows a second one. */
export function useMarketingSend<T>(on: MarketingSend<T> | undefined) {
  const [state, setState] = useState<MarketingSendState>("idle");
  const turn = useRef(0), busy = useRef(false);
  const send = async (data: T) => {
    if (busy.current) return;
    busy.current = true;
    const mine = ++turn.current;
    setState("busy");
    const yes = await answerOf(on, data, () => {
      if (mine === turn.current) setState("sent"); });
    busy.current = false;
    setState(yes ? "sent" : "failed");
  };
  const reset = () => {
    if (busy.current) return;
    turn.current++;
    setState("idle");
  };
  return { state, send, reset };
}

/** A form's submit: with a handler it stays on the page and waits for
 * the answer; with only an `action` the browser posts there; with
 * neither it says it could not send, and the words stay. */
export function useMarketingFormSend<T>(on: MarketingSend<T> | undefined,
  action: string | undefined, read: (data: FormData) => T) {
  const { state, send } = useMarketingSend(on);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    if (!on && action && action !== "#") return;
    e.preventDefault();
    void send(read(new FormData(e.currentTarget)));
  };
  return { state, submit };
}

/** The line under a form, announced to screen readers. */
export function MarketingSendStatus(p: { state: MarketingSendState }) {
  const { t } = useMarketing();
  return (
    <p role="status" className="mf-hint">{p.state === "sent" ? t.sent
      : p.state === "failed" ? t.sendFailed : ""}</p>
  );
}

// What the client does in a logo order, as one door (LEDGER 4rf, 4rl,
// 4rn, 4ry): pick (changeable for five minutes), one more set, feedback
// on a concept, a change to a piece (two rounds for each piece,
// by the engine's decideRevision), a correction of the client's own
// facts, and acceptance. Each is checked by `mayAsk` and recorded as
// one event; nothing else adds these events.
import { marketingClientLine } from "@payroll/contract";
import { classifyByRules, decideRevision } from "@payroll/engine/marketing";
import { marketingIntakeSet, marketingIsConfirmWord }
  from "@payroll/marketing/marketing";
import { closeQuestions, queueClientMessage, quoted }
  from "./client-messages";
import type { JobEnv } from "./jobs";
import { logoLine, pickLockedLine } from "./logo-client";
import { mayAsk, logoState, openFact } from "./logo-order";
import type { LogoEvents } from "./logo-ports";
import { workOf } from "./logo-standin";

/** The pieces a change may be asked for, two rounds each. */
export const LOGO_PIECES = ["logo", "business-cards", "signature",
  "stamp"] as const;

export type LogoAct =
  | { kind: "pick"; concept: string } | { kind: "more" }
  | { kind: "feedback"; text?: string; concept?: string }
  | { kind: "accept" }
  | { kind: "facts"; text: string }
  | { kind: "confirm-brief"; text: string }
  | { kind: "change"; piece: (typeof LOGO_PIECES)[number];
    text: string; fact?: boolean };
export type ActAnswer = { ok: true } | { ok: false; code: string;
  message: string };

const refuse = (code: string, message: string): ActAnswer =>
  ({ ok: false, code, message });

export async function logoAct(e: JobEnv, ev: LogoEvents, client: string,
  order: string, a: LogoAct, at: string): Promise<ActAnswer> {
  const list = await ev.list(client, order);
  const say = (key: string, kind: string, id: string) =>
    queueClientMessage(e, { client, key: `logo/${order}/${key}`, kind, at,
      ...logoLine(id, { minutes: 5 }) });
  if (a.kind === "pick") {
    const m = mayAsk(list, at, "pick");
    if (!m.ok) return refuse(m.code, m.message);
    const work = await workOf(e.records, client, order);
    if (!work.sets.some((s) => s.concepts.some((c) => c.id === a.concept))) {
      return refuse("not-shown", "that concept was not shown for this order");
    }
    const was = list.filter((x) => x.kind === "picked").length;
    await ev.add(client, order, { kind: "picked", concept: a.concept, at });
    if (was === 0) {
      await queueClientMessage(e, { client, key: `logo/${order}/pick-locked`,
        kind: "stage", at, ...pickLockedLine() });
    }
    return { ok: true };
  }
  if (a.kind === "confirm-brief") {
    if (logoState(list, at).step !== "brief-approval") {
      return refuse("not-asked", "no brief waits for you now");
    }
    // their own typed yes, the words an intake is confirmed with
    if (!marketingIsConfirmWord(marketingIntakeSet("logo-identity"),
      a.text)) return refuse("not-a-yes", "type yes to confirm the brief");
    await ev.add(client, order, { kind: "brief-approved",
      said: a.text.trim(), at });
    return { ok: true };
  }
  if (a.kind === "facts") {
    const fact = openFact(list);
    const text = a.text.trim();
    if (!fact || !text) return refuse("not-asked", "nothing is asked now");
    await ev.add(client, order, { kind: "facts-given", fact, text, at });
    await closeQuestions(e.records, client, `logo/${order}/facts/`);
    // read back once, so a wrong answer is seen before the files are made
    const n = list.filter((x) => x.kind === "facts-given").length + 1;
    await queueClientMessage(e, { client,
      key: `logo/${order}/facts-noted-${n}`, kind: "stage", at,
      ...marketingClientLine("order.fact-noted", {
        fact: marketingClientLine(
          `order.fact.${fact.toLowerCase().replaceAll(" ", "-")}`).en,
        value: quoted(text) }) });
    return { ok: true };
  }
  if (a.kind === "more") {
    const m = mayAsk(list, at, "more");
    if (!m.ok) return refuse(m.code, m.message);
    await ev.add(client, order, { kind: "more-asked", at });
    return { ok: true };
  }
  if (a.kind === "feedback") {
    const m = mayAsk(list, at, "revision-fact");
    if (!m.ok) return refuse(m.code, m.message);
    await ev.add(client, order, { kind: "feedback", at,
      ...(a.text ? { text: a.text } : {}),
      ...(a.concept ? { concept: a.concept } : {}) });
    return { ok: true };
  }
  if (a.kind === "accept") {
    if (logoState(list, at).step !== "review") {
      return refuse("not-waiting", "nothing waits for approval");
    }
    await ev.add(client, order, { kind: "accepted", at });
    return { ok: true };
  }
  const matter = a.fact ? "fact" : "taste";
  const m = mayAsk(list, at, matter === "fact" ? "revision-fact"
    : "revision-taste", a.piece);
  if (!m.ok) return refuse(m.code, m.message);
  if (matter === "taste") {
    const ck = `${client}/${order}`;
    const used = await e.records.get<string[]>("logo-changes", ck) ?? [];
    const kind = classifyByRules(a.text) === "full" ? "full" : "minor";
    const d = decideRevision({ pieces: LOGO_PIECES.length,
      used: used.map((piece) => ({ piece,
        kind: "minor" as const })) }, a.piece, kind);
    if (!d.ok) {
      await say(`${a.piece}/revision-used`, "stage", "revision-used");
      return refuse(d.reason, d.message);
    }
    await e.records.put("logo-changes", ck, [...used, a.piece]);
    const n = used.filter((x) => x === a.piece).length;
    await say(`${a.piece}/revising${n > 0 ? `-${n + 1}` : ""}`, "stage",
      "revising");
  }
  await ev.add(client, order, { kind: "revision-asked", matter,
    piece: a.piece, text: a.text, at });
  return { ok: true };
}

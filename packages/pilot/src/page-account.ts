// The plain-words account, built only from the run folder: who did
// what, the competitor study and the road of each piece of content.
// Each sentence links to the step it comes from; nothing is written
// on an agent's behalf: quotes are the documents' own words.
import { sayOf } from "./waiting";
import type { RunData } from "./page-data";
import { esc } from "./page-html";
import {
  callsOf, chainOf, docLink, docOf, makerOf, packsOf, readsOf, runLink,
  slotOf,
} from "./page-index";

type Rec = Record<string, any>;

const list = (items: string[]) => items.length === 0
  ? "<p class=n>Nothing of this kind is in the record.</p>"
  : `<ol>${items.map((i) => `<li>${i}</li>`).join("")}</ol>`;

function checks(d: RunData, e: Rec): string {
  const rev = (e.reviews ?? []) as Rec[];
  const said = rev.map((r) => `${esc(r.by)} ${r.verdict === "agree"
    ? "agreed" : `asked for a change (${esc(r.verdict)})`}${r.note
    ? `: "${esc(r.note)}"` : ""}`);
  const sign = e.signOff ? ` Signed off by ${esc(e.signOff.by)} on ${esc(
    e.signOff.date)}.` : "";
  return `${said.length ? ` Checked: ${said.join("; ")}.` : " No review "
    + "is recorded."}${sign}`;
}

const MAKES = ["start", "submit"];

function outcome(d: RunData, t: Rec): string {
  const v = t.step === "submit" ? t.version + 1 : t.version;
  const made = docOf(d, t.artifact, v);
  if (!made) return " No document of that version is on record.";
  const e = made.envelope as Rec;
  if (MAKES.includes(t.step)) {
    return ` It produced ${docLink(t.artifact, v)}.${checks(d, e)}`;
  }
  const mine = [e.signOff, ...(e.reviews ?? [])].find((x: Rec | undefined) =>
    x?.by === t.agent);
  return ` It examined ${docLink(t.artifact, t.version)}: ${mine
    ? "it recorded its verdict" : "no verdict of its own is recorded"
    + `; the document stands at "${esc(e.status)}"`}.${checks(d, e)}`;
}

/** 1. Who did what, in order. */
export function whoDidWhat(d: RunData): string {
  const items = d.tasks.map(({ task: t }) =>
    `${runLink(t, `The ${t.agent}`)} was asked: "${esc(t.todo)}".`
    + outcome(d, t));
  const back = d.tasks.filter(({ task: t }) => t.step === "submit"
    && /return/i.test(String(t.todo))).map(({ task: t }) =>
    `${runLink(t, `The ${t.agent}`)} had to rework ${docLink(t.artifact,
      t.version)} into ${docLink(t.artifact, t.version + 1)}. The return, `
    + `as it was put to the writer: "${esc(t.todo)}"`);
  const reviews = (x: Rec) => (x.record.envelope.reviews ?? []) as Rec[];
  const said = d.docs.flatMap((x) => reviews(x)
    .filter((r) => r.verdict !== "agree").map((r) =>
    `${docLink(x.record.envelope.artifact, x.record.envelope.version)}: `
    + `${esc(r.by)} said "${esc(r.verdict)}"${r.note
      ? ` and wrote "${esc(r.note)}"` : ""}.`));
  return `<h3>Who did what, in order</h3>${list(items)}`
    + `<h4>Where something was sent back, and why</h4>${list([...back,
      ...said])}`;
}

const STUDY = ["competitor-watch", "research-dossier"];

/** 2. The competitor and market study. */
export function competitorStudy(d: RunData): string {
  const items = d.docs.filter((x) => STUDY.includes(
    x.record.envelope.artifact)).map((x) => {
    const e = x.record.envelope as Rec;
    const t = makerOf(d, e.artifact, e.version);
    const calls = t ? callsOf(d, t.id) : [];
    const web = calls.filter((c) => /web|platform_read|escalate/
      .test(c.name)).map((c) => `${esc(c.name)} ${esc(JSON.stringify(
      c.input).slice(0, 160))}${c.accepted ? "" : " (refused)"}`);
    const reads = t ? readsOf(d, t.id).map((r) => `${esc(r.artifact)}${
      r.version ? ` v${r.version}` : ""}`) : [];
    return `${docLink(e.artifact, e.version)} was made by ${esc(e.author)}`
      + `${t ? ` (${runLink(t, "its run")})` : ""}. Sources it reached: `
      + `${web.length ? web.join("; ") : "none by web or platform tool"}`
      + `. Documents it opened: ${reads.join(", ") || "none"}. What it `
      + `found, quoted from the document: "${esc(sayOf(x.record.body,
        900))}"`;
  });
  return `<h3>The competitor and market study</h3>${list(items)}`;
}

const PIECES = /-deliverable$|^video-brief$/;

/** 3. Each piece of content: where it came from. */
export function pieces(d: RunData): string {
  const items = d.docs.filter((x) => PIECES.test(
    x.record.envelope.artifact)).map((x) => {
    const e = x.record.envelope as Rec;
    const t = makerOf(d, e.artifact, e.version);
    const chain = chainOf(d, e.artifact, e.version).map((c) => {
      const up = docOf(d, c.artifact, c.version);
      const hand = ((up?.envelope.handOff ?? []) as Rec[]).map((h) =>
        `"${esc(h.next)}"`).join(" ");
      return `${docLink(c.artifact, c.version)} by ${esc(
        up?.envelope.author ?? "an unknown author")}${hand
        ? `, which handed on: ${hand}` : ""}`;
    });
    const slot = slotOf(d, x.record.key);
    const from = slot ? ` It came from calendar slot ${esc(slot.id)} of ${
      docLink(slot.calendar.artifact, slot.calendar.version)}, which `
      + `reads: "${esc(sayOf(slot.rows.map((r) => r.row), 500))}".`
      : " No calendar slot is named for it.";
    const arabic = ((e.reviews ?? []) as Rec[]).some((r) =>
      r.by === "arabic-editor");
    return `${docLink(e.artifact, e.version)}: written by <b>${esc(
      e.author)}</b>.${from} It also came from: ${chain.join("; ")
      || "no earlier "
      + "document is listed"}. In its run the writer opened: ${(t ? readsOf(
      d, t.id) : []).map((r) => esc(r.artifact)).join(", ") || "no "
      + "document"} and read pack files: ${(t ? packsOf(d, t.id) : [])
      .map(esc).join(", ") || "none"}.${checks(d, e)} The Arabic editor ${
      arabic ? "reviewed it" : "is not among its reviewers"}.`
      + `${approver(e)}`;
  });
  return `<h3>Each piece of content</h3>${list(items)}`;
}

/** Who approved a document, from its own envelope. */
export function approver(e: Rec): string {
  const c = e.clientApproval as Rec | undefined;
  const r = e.release as Rec | undefined;
  return `${c ? ` Approved for the client by ${esc(c.name)} (${esc(
    c.role)}) on ${esc(c.date)}; proof: "${esc(c.proof)}".`
    : " No client approval is recorded."}${r ? ` Released by ${esc(r.by)}`
    + ` on ${esc(r.date)} at level ${esc(r.level)}.` : ""}`;
}

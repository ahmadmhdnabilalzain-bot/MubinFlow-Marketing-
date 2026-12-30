#!/usr/bin/env node
// Do the owner's rule cards reach the seats (LEDGER 4vn, 4sk)? Builds
// the real text the knowledge door hands the maker, the writer and the
// judge of a social film, a carousel, a website, a logo and an ad, and
// searches it for every card of that service.
//   node tools/rule-reach.mjs [--write]
import 'tsx';
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { JUDGE_SEAT } from "./lib/bar-judge.mjs";
import { assemble, REPO } from "./lib/model-door.mjs";
import { cardsFor } from "./lib/ledger-scope.mjs";

export const REPORT = "docs/verification/rule-reach.txt";
const seat = (role, ...actions) => ({ role, actions });
const judge = (action) => ({ role: JUDGE_SEAT, actions: [action],
  stepKind: "review", blind: true });

/** Piece -> its service and its maker, writer and judge seats. */
export const PIECES = {
  film: { service: "social-content", seats: [
    seat("generation-specialist", "film-shot"),
    seat("social-media-manager", "film-script"), judge("film-shot")] },
  carousel: { service: "social-content", seats: [
    seat("graphic-designer", "carousel"),
    seat("copywriter", "carousel"), judge("carousel")] },
  website: { service: "website", seats: [
    seat("web-developer", "page-layout"),
    seat("copywriter", "web-copy"), judge("page-layout")] },
  logo: { service: "logo-and-identity", seats: [
    seat("logo-designer", "logo-mark"),
    seat("copywriter", "client-message"), judge("logo-mark")] },
  ad: { service: "social-campaigns", seats: [
    seat("generation-specialist", "picture-product"),
    seat("copywriter", "ad-copy"), judge("ad-copy")] },
};

export const lineOf = (c) => `- ${c.id}: ${c.text}\n`;

/** The cards of `cards` that the text does not hold. */
export const missing = (text, cards) =>
  cards.filter((c) => !text.includes(lineOf(c)));

/** [{piece, service, seats: [{role, lost: [card]}], cards}] */
export function reach(root = REPO) {
  return Object.entries(PIECES).map(([piece, p]) => {
    const cards = cardsFor(root, p.service);
    const seats = p.seats.map((s) => {
      const door = assemble(s.role, root, { service: p.service,
        actions: s.actions, stepKind: s.stepKind, blind: s.blind });
      return { role: s.role, bytes: Buffer.byteLength(door.prefix),
        lost: missing(door.prefix, cards) };
    });
    return { piece, service: p.service, cards, seats };
  });
}

const mark = (r, id) => r.cards.some((c) => c.id === id)
  ? r.seats.map((s) => s.lost.some((c) => c.id === id) ? "N" : "y").join("")
  : "-";

/** The filed table: one line a rule, maker writer judge per piece. */
export function report(rows) {
  const ids = [...new Set(rows.flatMap((r) => r.cards.map((c) => c.id)))];
  const out = ["Rule reach: the door text built for each seat and searched",
    "for each rule card. Three letters a piece: maker, writer, judge.",
    "y found, N not found, - the rule does not bind that service.", ""];
  for (const r of rows) {
    out.push(`${r.piece} (${r.service}): ${r.cards.length} cards`);
    for (const s of r.seats) out.push(`  ${s.role}: ${s.bytes} bytes `
      + `handed, ${s.lost.length} cards not found`);
  }
  out.push("", `rule  ${rows.map((r) => r.piece.padEnd(9)).join("")}`);
  for (const id of ids) {
    out.push(`${id.padEnd(6)}${rows.map((r) => mark(r, id).padEnd(9))
      .join("")}`.trimEnd());
  }
  return `${out.join("\n")}\n`;
}

export const SEAT_IDS = "org/seat-rule-ids.json";

/** What a seat holds on a service: its role file and the door's text. */
export const seatText = (role, service, root = REPO) => `${fs.readFileSync(
  path.join(root, "agents", role, "agent.md"), "utf8")}\n${
  assemble(role, root, { service }).prefix}`;

/** ["<service> <role>: <ids>"]: rule ids a seat held and holds no more.
 * `text` may be given by a test that plants a loss. */
export function seatLosses(root = REPO, text = seatText) {
  const kept = JSON.parse(fs.readFileSync(path.join(root, SEAT_IDS), "utf8"));
  return Object.entries(kept.services).flatMap(([service, ids]) =>
    Object.entries(kept.seats).flatMap(([role, own]) => {
      const held = new Set(text(role, service, root)
        .match(/\b[1-9][a-z]{1,2}\b/g));
      const lost = [...kept.common, ...ids, ...own]
        .filter((id) => !held.has(id) && !kept.left[id]);
      return lost.length ? [`${service} ${role}: ${lost.join(" ")}`] : [];
    }));
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const rows = reach();
  if (process.argv.includes("--write")) {
    fs.writeFileSync(path.join(REPO, REPORT), report(rows));
  }
  const lost = rows.flatMap((r) => r.seats.filter((s) => s.lost.length)
    .map((s) => `${r.piece} ${s.role}: ${s.lost.length} cards not found`))
    .concat(seatLosses());
  console.log(lost.join("\n") || "every binding card reaches every seat");
  process.exit(lost.length ? 1 : 0);
}

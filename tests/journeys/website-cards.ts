// The card path's seats at their edge for the launch walk (LEDGER 4yg,
// 4sm): the writers', the reader's, the picture model's, the expansion's
// and the comparing seat's answers are recorded stand-ins; the cards'
// gates, pictures' filing, the client's pick, the comparison's capture
// and every filing are the production ones. No paid call.
import fs from "node:fs";
import path from "node:path";
// @ts-expect-error plain module of the flow's tools
import { withInkAndGround } from "../../tools/lib/brand-pair.mjs";
// @ts-expect-error plain module of the flow's tools
import { SCREEN_IDS } from "../../tools/lib/card-preview.mjs";
// @ts-expect-error plain module of the flow's tools
import { standInDeps } from "../../tools/lib/card-steps-testkit.mjs";

type Seams = { models: unknown; readerModel: unknown; brandDir: string;
  ask(q: unknown): Promise<unknown>; image(a: unknown): Promise<unknown>;
  seat(q: unknown): Promise<unknown>;
  expand(a: unknown): Promise<unknown> };

const OUR_SCREENS = new RegExp((SCREEN_IDS as string[])
  .map((id) => id.replace(/-/g, " ")).join("|"), "gi");

/** The stand-ins made from the order file, once it exists. */
export function cardSeams(order: () => string) {
  let made: Seams | undefined;
  const deps = () => (made ??= standInDeps(order()).deps as Seams);
  const probe = () => standInDeps(order()).deps as Seams;
  // the recorded cards were written for an order of two products; this
  // bakery's brief lists none, so their slots read as its own cakes
  const bakery = async (q: unknown) => {
    const r = await deps().ask(q) as { text: string };
    return { ...r, text: r.text.replaceAll("{product:1}", "our cakes")
      .replaceAll("{product:2}", "celebration cakes")
      .replace(/\{status:\d\}/g, "made to order")
      // and the screens they name are the client's one photo, as a
      // writer told what is on file would write it
      .replace(OUR_SCREENS, "product shot")
      .replace(/"firstScreen"\s*:\s*"/g, "$&The product shot. ") };
  };
  return { get models() { return probe().models; },
    get readerModel() { return probe().readerModel; },
    get brandDir() { return path.dirname(order()); },
    // the walk's own jobs folder, as the real host gives its makers
    get jobsRoot() { return process.env["MF_JOBS_ROOT"]; },
    ask: bakery,
    seat: (q: unknown) => deps().seat(q),
    image: (a: unknown) => deps().image(a),
    // the picked card written out: the seat's recorded concept
    expand: async (a: unknown) => {
      const { pick } = a as { pick: string };
      return { costUsd: 0, model: "claude-sonnet-5-6", concept: { id: pick,
        // in the card's own words, as the real seat is told to write them
        status: "approved", headline: headlineOf(order(), pick),
        centralIdea: "the cake, made to order", message: "made to order",
        leadBelief: "fresh", statement: "S1", lookAndFeel: "warm",
        // the seat keeps the palette as given: the kept colours, with
        // ink and ground where the brand has one colour alone
        layout: ["hero", "shop", "contact"],
        palette: withInkAndGround(CARD_COLOURS),
        heroTreatment: "the cake" } };
    } };
}

/** The picked card's headline, "English / Arabic" (4yg). */
function headlineOf(order: string, id: string): string {
  const { kept } = JSON.parse(fs.readFileSync(path.join(
    path.dirname(order), "docs", "concept-cards.json"), "utf8")) as {
    kept: { id: string; filled: { headline: string;
      headlineAr?: string } }[] };
  const { headline, headlineAr } = kept.find((k) => k.id === id)!.filled;
  return [headline, headlineAr].filter(Boolean).join(" / ");
}

/** A card needs a ground and a text colour that reads on it: the
 * bakery keeps three colours, its gold last (the accent). */
export const CARD_COLOURS = ["1B1208", "FFF8EC", "C9A227"];

/** The comparing seat's recorded answer; `verdicts` are used in order,
 * the last one kept. Each call is noted in `seen`. */
export function matchSeat(seen: string[][], verdicts = ["match"]) {
  return async (q: { files: { name: string }[] }) => {
    seen.push(q.files.map((f) => f.name));
    const verdict = verdicts[Math.min(seen.length, verdicts.length) - 1];
    return { costUsd: 0, model: "claude-opus-5-6", text: JSON.stringify({
      verdict, note: verdict === "match" ? "the approved first screen is "
        + "on the page" : "the headline differs from the picture" }) };
  };
}

/** The ids of the cards the client is shown, as filed beside the order. */
export const shownCards = (order: string): string[] => JSON.parse(
  fs.readFileSync(path.join(path.dirname(order), "docs",
    "concept-cards.json"), "utf8")).shown;

/** The design seat's recorded answer for a unit of a whole-site build:
 * a plain system, and for a page one allowed layout for each section,
 * never the same twice in a row. */
export function designSaid(q: { unit: string; task: string;
  model: string }) {
  let last = "";
  const sections = [...q.task.matchAll(/^section \d+: .*may use: (.+?)"?$/gm)]
    .map((m) => {
      const can = m[1]!.trim().split(" ");
      last = can.find((l) => l !== last) ?? can[0]!;
      return { layout: last, screen: null };
    });
  const said = q.unit === "system" ? { ground: "dark", accent: "#C9A227",
    scene: "none", css: "" } : q.unit === "design-pass" ? { faults: [] }
    : { hero: "type", heroScreen: null, sections, css: "" };
  return { text: JSON.stringify(said), model: q.model, costUsd: 0 };
}

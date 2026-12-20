import { join, type T } from "./i18n";
import { marketingArabicIn } from "@payroll/contract/arabic-in";
import arGroup from
  "../../../org/client-arabic/groups/proof-law-content-article.json";
const arIn = marketingArabicIn("proof-law-content-article", arGroup);

export interface Q { n: string; h: T; p: T[] }

export const ARTICLE = {
  title: {
    en: "Five questions before you sign a supply agreement | Harbour Wynne",
    ar:
      arIn("k001",
        "Five questions before you sign a supply agreement | Harbour "
        + "Wynne"),
  } as T,
  description: {
    en: "A practice note on reading a supply agreement before signing it.",
    ar:
      arIn("k002",
        "A practice note on reading a supply agreement before signing it."),
  } as T,
  tag: { en: "Practice note, commercial contracts",
    ar: arIn("k003", "Practice note, commercial contracts") } as T,
  h1: { en: "Five questions to ask before you sign a supply agreement",
    ar:
      arIn("k004",
        "Five questions to ask before you sign a supply agreement") } as T,
  standfirst: {
    en: join("Most supply disputes begin in a clause nobody discussed. ",
      "These five questions find that clause while it is still cheap ",
      "to change."),
    ar: join(
      arIn("k005", "Most supply disputes start in a clause nobody discussed. "),
      arIn("k006",
        "These five questions uncover that clause while it is still "
        + "cheap to change.")),
  } as T,
  by: { en: "By the commercial contracts team",
    ar: arIn("k007", "By the commercial contracts team") } as T,
  dateLabel: { en: "Dated", ar: arIn("k008", "Dated") } as T,
  date: { en: "11 December 2026", ar: arIn("k009", "11 December 2026") } as T,
  isoDate: "2026-12-11",
  readLabel: { en: "Reading time", ar: arIn("k010", "Reading time") } as T,
  read: { en: "6 minutes", ar: arIn("k011", "6 minutes") } as T,
  refLabel: { en: "Reference", ar: arIn("k012", "Reference") } as T,
  toc: { en: "In this note", ar: arIn("k013", "In this note") } as T,
  qs: [
    { n: "1", h: { en: "Who carries the risk while the goods move?",
      ar: arIn("k014", "Who carries the risk while the goods move?") },
    p: [
      { en: join("Risk and ownership usually pass at different moments, ",
        "and the contract should say both. If it names a delivery term, ",
        "check that the term and the transfer clause agree."),
      ar: join(
        arIn("k015", "Risk and title usually pass at two different moments, "),
        arIn("k016",
          "and the contract should name both. If it fixes a delivery "
          + "term, check "),
        arIn("k017", "that it agrees with the title-transfer clause.")) },
      { en: join("Ask what happens to goods that are lost in the gap, and ",
        "who must insure them. A silent contract leaves both questions ",
        "to a court."),
      ar: join(
        arIn("k018",
          "Ask what happens to goods lost in the gap between the two, "),
        arIn("k019",
          "and who must insure them. A silent contract leaves both "
          + "questions to the court.")) },
    ] },
    { n: "2", h: { en: "What exactly counts as late?",
      ar: arIn("k020", "What exactly counts as late?") },
    p: [
      { en: join("A delivery date without a tolerance is a trap for the ",
        "supplier; a tolerance without a limit is a trap for the buyer. ",
        "Look for the day on which a delay becomes a breach."),
      ar: join(
        arIn("k021",
          "A delivery date with no margin is a trap for the supplier; a "
          + "margin with no limit is a trap "),
        arIn("k022",
          "for the buyer. Look for the day on which delay becomes breach.")) },
    ] },
    { n: "3", h: { en: "How is the price allowed to move?",
      ar: arIn("k023", "How is the price allowed to move?") },
    p: [
      { en: join("Fixed prices are rare in long agreements. Find the ",
        "formula, the index it uses, and who may call for a review."),
      ar: join(arIn("k024", "Fixed prices are rare in long agreements. "),
        arIn("k025",
          "Fix the formula, the index relied on and who may ask for a "
          + "review.")) },
    ] },
    { n: "4", h: { en: "Which law and which forum will decide?",
      ar: arIn("k026", "Which law and which forum will decide?") },
    p: [
      { en: join("Choose the governing law and the forum together. A ",
        "clause that names one and not the other tends to produce the ",
        "first dispute: where the dispute is heard."),
      ar: join(
        arIn("k027", "Choose the governing law and the forum together. "),
        arIn("k028",
          "A clause that names one without the other creates the first "
          + "dispute: "),
        arIn("k029", "where the dispute is heard.")) },
    ] },
    { n: "5", h: { en: "How does it end, and what survives?",
      ar: arIn("k030", "How does it end, and what survives?") },
    p: [
      { en: join("List what continues after termination: payment, ",
        "confidentiality, stock held for the other side. Then check ",
        "that each survives in writing, not by assumption."),
      ar: join(
        arIn("k031",
          "List what continues after termination: payment, "
          + "confidentiality and stock "),
        arIn("k032",
          "held for the other party. Then make sure each one survives in "
          + "writing, "),
        arIn("k033", "not by assumption.")) },
    ] },
  ] as Q[],
  quote: {
    en: join("The clause nobody discussed is the clause ",
      "that gets argued over."),
    ar:
      arIn("k034",
        "The clause nobody discussed is the clause that will be disputed."),
  } as T,
  tableTitle: { en: "The five questions at a glance",
    ar: arIn("k035", "The five questions at a glance") } as T,
  cols: [
    { en: "Clause", ar:
      arIn("k036", "Clause") }, { en: "Check", ar: arIn("k037", "Check") },
    { en: "Days to settle", ar: arIn("k038", "Days to settle") },
  ] as T[],
  rows: [
    [{ en: "Risk transfer", ar: arIn("k039", "Risk transfer") },
      { en: "Delivery term and insurance", ar:
        arIn("k040", "Delivery term and insurance") },
      "5"],
    [{ en: "Late delivery", ar: arIn("k041", "Late delivery") },
      { en: "Tolerance and breach date", ar:
        arIn("k042", "Tolerance and breach date") },
      "3"],
    [{ en: "Price review", ar: arIn("k043", "Price review") },
      { en: "Index and who may call", ar:
        arIn("k044", "Index and who may call") },
      "10"],
    [{ en: "Law and forum", ar: arIn("k045", "Law and forum") },
      { en: "Both named, and agreeing", ar:
        arIn("k046", "Both named, and agreeing") },
      "2"],
    [{ en: "Termination", ar: arIn("k047", "Termination") },
      { en: "What survives, in writing", ar:
        arIn("k048", "What survives, in writing") }, "7"],
  ] as [T, T, string][],
  note: {
    en: join("Illustrative text for a demonstration site, from an ",
      "invented firm. It is not legal advice and cites no law."),
    ar: join(
      arIn("k049",
        "Illustrative text for a demonstration site of a fictional firm. "),
      arIn("k050",
        "It is not legal advice and does not rest on any particular law.")),
  } as T,
  contactLead: {
    en: "Questions about a draft in front of you? Write to",
    ar: arIn("k051", "Questions about a draft in front of you? Write to"),
  } as T,
  back: { en: "All notes on the home page",
    ar: arIn("k052", "All notes on the home page") } as T,
};

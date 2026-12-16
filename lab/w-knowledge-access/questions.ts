// Five questions asked in other words than the file's (LEDGER 4lp):
// each answers from the same file as one of the ten in
// ../flow-map/knowledge-questions.ts, and avoids that file's words.
import type { Q } from "../flow-map/knowledge-questions";

export const REWORDED: Q[] = [
  { role: "project-manager", artifact: "website-launch",
    question: "Once a site is published, for how long must the people "
      + "we nominated stay reachable if something breaks? Give the "
      + "figure with its unit and the file it comes from.",
    expect: /\b72\b/, file: "checklists/go-live.md" },
  { role: "creative-director", artifact: "website-concept",
    question: "What is the longest, counted in words, that the single "
      + "promise of a creative brief may run? Give the figure and the "
      + "file.",
    expect: /\b20\b|twenty/i, file: "checklists/pre-handoff.md" },
  { role: "operations-manager", artifact: "website-build",
    question: "Before a client assurance review, how recent must our "
      + "reading of the supplier and processor inventory be? Give the "
      + "limit and the file.",
    expect: /\b30\b/, file: "checklists/client-assurance-review.md" },
  { role: "web-developer", artifact: "website-build",
    question: "On a page we build, what is the largest number of words "
      + "allowed in a main heading? Give the number and the file that "
      + "says so.",
    expect: /\b4\b|four/i, file: "checklists/master-guide-3.md" },
  { role: "graphic-designer", artifact: "website-design",
    question: "On a small handset screen, at what pixel width, and in "
      + "how many seconds at most, must the key message be understood? "
      + "Give both numbers and the file.",
    expect: /360/, file: "checklists/pre-handoff.md" },
];

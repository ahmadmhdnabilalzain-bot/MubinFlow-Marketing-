// One question per role on the website path, each answered by one
// line of that role's own pack (the file is named in `file`).
export type Q = { role: string; artifact: string; question: string;
  expect: RegExp; file: string };

export const QUESTIONS: Q[] = [
  { role: "account-manager", artifact: "client-brief",
    question: "From your dashboard review checklist: within how many "
      + "seconds must a reader find the goal metric on the first view? "
      + "Answer with the number and the file you took it from.",
    expect: /\b10\b|ten seconds/i, file: "checklists/dashboard-review.md" },
  { role: "client-onboarding", artifact: "client-brief",
    question: "From your onboarding metrics checklist: how often is the "
      + "client-action log reviewed, and for how many days? Answer in one "
      + "sentence and name the file.",
    expect: /daily.*14|14.*daily/i,
    file: "checklists/onboarding-metrics.md" },
  { role: "copywriter", artifact: "website-copy",
    question: "From your Arabic text hygiene checklist: what does NFKC "
      + "make of U+FDFA, and how long is the result? One sentence, name "
      + "the file.",
    expect: /18/, file: "checklists/arabic-text-hygiene.md" },
  { role: "creative-director", artifact: "website-concept",
    question: "From your pre-handoff checklist: how many words at most "
      + "may the proposition of a creative brief be? Number and file.",
    expect: /\b20\b|twenty/i, file: "checklists/pre-handoff.md" },
  { role: "generation-specialist", artifact: "website-concept-pictures",
    question: "From your before-submit checklist: for a film, how is the "
      + "duration worked out from the beats, and what is the minimum? "
      + "One sentence, name the file.",
    expect: /2\.5/, file: "checklists/before-submit.md" },
  { role: "graphic-designer", artifact: "website-design",
    question: "From your pre-handoff checklist: at what width, and in "
      + "under how many seconds, must the one message read? Name the "
      + "file.",
    expect: /360/, file: "checklists/pre-handoff.md" },
  { role: "marketing-strategist", artifact: "marketing-strategy",
    question: "From your Arabic automated checks file: in the residual "
      + "risk example, what response rate in the first how many days is "
      + "the early signal? Name the file.",
    expect: /\b8\b.*\b3\b/, file: "checklists/arabic-automated-checks.md" },
  { role: "operations-manager", artifact: "website-build",
    question: "From your client assurance review checklist: within how "
      + "many days must the tool and sub-processor register have been "
      + "read? Number and file.",
    expect: /\b30\b/, file: "checklists/client-assurance-review.md" },
  { role: "project-manager", artifact: "website-launch",
    question: "From your go-live checklist: for how many hours after "
      + "go-live must named agents be available? Number and file.",
    expect: /\b72\b/, file: "checklists/go-live.md" },
  { role: "web-developer", artifact: "website-build",
    question: "From your master guide (G43): how many words at most may "
      + "a headline have on a built page? Number and file.",
    expect: /\b4\b|four/i, file: "checklists/master-guide-3.md" },
];

export type Verdict = "passed" | "failed" | "unsure";
export type DigitSet = "arabic-indic" | "western";

export type FindingKind =
  | "notdef" | "join-missing" | "join-broken" | "direction"
  | "presentation-forms" | "digits-mixed" | "digits-wrong-set"
  | "punctuation-latin" | "word-unread" | "word-reversed"
  | "page-lang" | "page-dir" | "arabic-as-image" | "face-not-loaded";

/** Where a finding sits: a character range in the source, or a node. */
export type Where = {
  line: number; index: number; span: string;
  run?: number; size?: number; selector?: string;
};

export type Finding = {
  kind: FindingKind;
  /** "error" decides a failed verdict; "warn" only an unsure one. */
  level: "error" | "warn";
  message: string;
  where: Where;
  /** File name of a PNG crop, relative to the output directory. */
  crop?: string;
};

export type SizeResult = {
  size: number; words: number; read: number; ratio: number;
  status: Verdict; selector?: string;
};

export type CheckResult = {
  verdict: Verdict;
  reasons: string[];
  findings: Finding[];
  readBack: SizeResult[];
  limits: string[];
};

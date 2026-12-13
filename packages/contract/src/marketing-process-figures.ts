// What a client is never told of how the work was made (`LEDGER.md`
// 4bn): how many agents or runs made a thing, what it cost the agency
// to make, the time the machines took. These are the operator's
// figures. The check reads a text by its words and a document by the
// fields that carry such figures; the operator's pages are not read.

/** Fields that carry a figure of the making, whatever they hold. */
export const MARKETING_PROCESS_FIELDS: readonly string[] = [
  "agentRuns", "agentCount", "agents", "runs", "runCount", "runsMade",
  "modelCalls", "toolCalls", "tokens", "inputTokens", "outputTokens",
  "internalCost", "agencyCost", "ourCost", "wholeCost", "actualCost",
  "costMicros", "modelCost", "machineSeconds", "machineTime",
  "renderSeconds", "computeSeconds",
];

const N = "\\d[\\d,.]*|one|two|three|four|five|six|seven|eight|nine|ten"
  + "|eleven|twelve|dozens?|hundreds?";
const THING = "agents?|agent[- ]runs?|model[- ]runs?|model calls?|"
  + "tool calls?|tokens?";

/** Each way a text states the making, with the words that name it. */
const WORDS: { re: RegExp; says: string }[] = [
  { re: new RegExp(`\\b(?:${N})\\s+(?:${THING})\\b`, "iu"),
    says: "a count of agents or runs" },
  { re: /\bhow many (?:agents|runs)\b/iu, says: "a count of agents or runs" },
  { re: /\b(?:agents?|agent runs?)\s+(?:ran|worked|made|wrote|did)\b/iu,
    says: "what the agents did" },
  { re: /\b(?:agency'?s|our) (?:own |whole |internal )?costs?\b/iu,
    says: "the agency's own cost" },
  { re: /\bcosts? (?:us|the agency)\b|\bcost to (?:make|produce|run)\b/iu,
    says: "the agency's own cost" },
  { re: /\bmachine (?:time|seconds|hours|minutes)\b|\bcompute time\b/iu,
    says: "machine time" },
  { re: /\brender(?:ing)? time\b/iu, says: "machine time" },
  { re: /(?:\d|[٠-٩])\s*(?:وكيل|وكلاء|عملية تشغيل)/u,
    says: "a count of agents or runs" },
  { re: /وقت الآلة|تكلفة (?:الوكلاء|التشغيل)|كلفتنا/u,
    says: "the agency's cost or machine time" },
];

/** What the text says of the making, or null. */
export function marketingProcessFigureIn(text: string): string | null {
  for (const w of WORDS) if (w.re.test(text)) return w.says;
  return null;
}

/** The first field of a body that carries a figure of the making. */
export function marketingProcessFieldIn(body: unknown): string | null {
  if (Array.isArray(body)) {
    for (const x of body) {
      const f = marketingProcessFieldIn(x);
      if (f !== null) return f;
    }
  } else if (body && typeof body === "object") {
    for (const [k, v] of Object.entries(body)) {
      if (MARKETING_PROCESS_FIELDS.includes(k)) return k;
      const f = marketingProcessFieldIn(v);
      if (f !== null) return f;
    }
  }
  return null;
}

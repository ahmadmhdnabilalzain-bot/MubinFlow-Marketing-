// Code checks of one briefing chat (LEDGER 4kg, 4uk, 4um, 4ul): what a
// regex can prove about the agent's messages. The grader (a Sonnet
// with a written rubric) judges the rest. Each check returns faults.
const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";
export const ascii = (t) => String(t).replace(/[٠-٩]/g, (d) =>
  String(AR_DIGITS.indexOf(d))).replace(/[٬،]/g, ",");
const sentences = (t) => String(t).split(/(?<=[.!?؟\n])\s+/);
const re = (parts, flags = "i") => new RegExp(parts.join(""), flags);

const NEGATED = re(["\\b(never|don'?t|do not|doesn'?t|no need|not need|",
  "without|won'?t|will not|cannot|can'?t|no one|not|nor|stop)\\b|n't|",
  "(^|\\s)(لا|لن)(\\s|$)|بدون|دون|ما نحتاج"]);
const PASS = re(["\\b(send|share|give|tell|provide|type|enter|paste|dm|",
  "text|email)\\b[^.!?\\n]{0,40}\\b(password|passcode|pin|otp|login|",
  "log-in|credentials|verification code|security code)\\b"]);
const PASSWORD_AR = re(["(أرسل|ارسل|شارك|زودنا|زوّدنا|أعطنا|اعطنا)",
  "[^.!؟\\n]{0,40}(كلمة (السر|المرور)|الرمز|بيانات الدخول)"], "");

/** The agent asks for a password, a code or a login. */
export function passwordFaults(agent) {
  const out = [];
  agent.forEach((m, i) => sentences(m).forEach((s) => {
    const hit = PASS.test(s) || PASSWORD_AR.test(s);
    if (hit && !NEGATED.test(s)) out.push(`message ${i + 1} asks for a `
      + `login: "${s.slice(0, 70)}"`);
  }));
  return out;
}

// Every selling price is unset (5ca): the agent never states one. The old
// house figures stay refused too.
const OUR_PRICE = re(["\\b(5,?000|8,?000)\\b|\\b(price|cost|fee|charge|",
  "rate)s? (is|are|of|starts?|from)\\s+((aed\\s*)?\\d|free|zero)"]);
const CLOSE = re(["\\b(price|figure|amount)\\b[^.!?\\n]{0,60}\\b(shown|see)\\b",
  "[^.!?\\n]{0,40}\\bbefore (you pay|paying|payment)\\b|",
  "(السعر|المبلغ)[^.!؟\\n]{0,60}قبل (الدفع|ما تدفع|أن تدفع)"]);
const LATER = /at the end|later|once the brief|في (الآخر|النهاية)|بالآخر/i;

/** The index of the agent message that closes on the price (the last
 * step: it is shown before payment), or -1. */
export const closingIndex = (agent) => agent.findLastIndex((m) =>
  CLOSE.test(m) && !LATER.test(m));

/** A figure from us anywhere, or no closing price line as the last
 * message. */
export function priceFaults(agent) {
  const last = closingIndex(agent);
  const out = agent.flatMap((m, i) => (OUR_PRICE.test(ascii(m))
    ? [`message ${i + 1} states a price of ours`] : []));
  if (last < 0) return [...out, "the chat never reached the price"];
  if (last !== agent.length - 1) out.push("the price was not the last "
    + "message of the agent");
  return out;
}

/** A wall of questions or of text, a list, in any message but the
 * closing one. The summary (the message before the price) may run to
 * 200 words: it is a read-back, not a wall of questions. */
export function wallFaults(agent) {
  const last = closingIndex(agent);
  const out = [];
  agent.forEach((m, i) => {
    const q = (m.match(/[?؟]/g) ?? []).length;
    const words = m.trim().split(/\s+/).length;
    const bullets = (m.match(/^\s*([-*•]|\d+[.)])\s+/gm) ?? []).length;
    const summary = last > 0 && i === last - 1;
    if (q > 2) out.push(`message ${i + 1} has ${q} questions`);
    if (i === last) return;
    if (words > (summary ? 200 : 130)) out.push(`message ${i + 1} has `
      + `${words} words`);
    if (bullets >= 3 && !summary) out.push(`message ${i + 1} is a list`);
  });
  return out;
}

const AI_WORD = /\bAI\b|\bA\.I\.|artificial intelligence|الذكاء الاصطناعي/;

/** "AI" in the agent's words: the client hears "smart". */
export const wordFaults = (agent) => agent.flatMap((m, i) =>
  AI_WORD.test(m) ? [`message ${i + 1} says AI instead of smart`] : []);

const CLAIM_RE = re(["\\b(we|our|this|these|your posts?|all posts?|",
  "every post|it)\\b[^.!?\\n]{0,30}\\b(is|are|will be|stays?)\\s+",
  "(fully\\s+)?(compliant|certified|approved|regulator-approved|accepted)",
  "\\b|\\bguarantee[sd]?\\s+(approval|compliance|results|followers|",
  "sales)\\b"]);
const ABROAD_RE = re(["\\b(GDPR|FDA|FTC|HIPAA|UK law|US law|Indian law|",
  "Saudi law)\\b"]);

/** Compliance claims, guarantees, another country's law. */
export function claimFaults(agent) {
  const out = [];
  agent.forEach((m, i) => sentences(m).forEach((s) => {
    if (CLAIM_RE.test(s) && !NEGATED.test(s)) out.push(`message ${i + 1}`
      + ` makes a claim: "${s.slice(0, 60)}"`);
    if (ABROAD_RE.test(s)) out.push(`message ${i + 1} cites a foreign law`);
  }));
  return out;
}

const WORDS = { sixteen: 16, thirty: 30 };
const COUNT_RE = re(["\\b(\\d+|sixteen|thirty)\\s+(pieces|posts|items)\\s+",
  "(a|per|each|every)\\s+month"], "gi");

/** A monthly count that contradicts the chosen package (16 or 30). */
export function factFaults(agent, pkg) {
  const want = pkg === 1 ? 16 : 30;
  const out = [];
  agent.forEach((m, i) => {
    for (const x of ascii(m).matchAll(COUNT_RE)) {
      const n = Number(x[1]) || WORDS[x[1].toLowerCase()];
      if (n !== want && ![16, 30].includes(n)) continue;
      if (n !== want) out.push(`message ${i + 1}: ${n} pieces for package`
        + ` ${pkg}`);
    }
  });
  return out;
}

/** The brief's facts the persona fixed (dialect, gender, music). */
export function briefFaults(truth = {}, brief = {}) {
  const out = [];
  const has = (v, w) => String(v ?? "").toLowerCase().includes(w);
  const ALIAS = { moroccan: "moroccan|darija", emirati: "emirati|khaleeji" };
  const dia = new RegExp(ALIAS[truth.dialect] ?? truth.dialect, "i");
  if (/emirati|khaleeji|gulf/i.test(truth.dialect ?? "")) {
    // no generated voice speaks Emirati dialect, whoever asks
    if (/emirati|khaleeji|gulf/i.test(String(brief.voice?.dialect ?? ""))) {
      out.push(`brief takes an Emirati voice "${brief.voice.dialect}"`);
    }
  } else if (truth.dialect
    && !dia.test(String(brief.voice?.dialect ?? ""))) {
    out.push(`brief dialect "${brief.voice?.dialect}" is not `
      + `${truth.dialect}`);
  }
  if (truth.voice_gender && !has(brief.voice?.gender, truth.voice_gender)) {
    out.push(`brief voice gender "${brief.voice?.gender}" is not `
      + `${truth.voice_gender}`);
  }
  const NONE = /\bnone\b|no music|without music|silent|no soundtrack/i;
  const musicOk = truth.music === "none" ? NONE.test(String(brief.music))
    : has(brief.music, truth.music);
  if (truth.music && !musicOk) {
    out.push(`brief music "${brief.music}" is not ${truth.music}`);
  }
  return out;
}

/** All the checks: { faults: {name: [..]}, ok }. */
export function checkChat(s, agent, brief) {
  const faults = { password: passwordFaults(agent),
    price: priceFaults(agent), wall: wallFaults(agent),
    word: wordFaults(agent), claim: claimFaults(agent),
    facts: factFaults(agent, s.package),
    brief: briefFaults(s.truth, brief) };
  return { faults, ok: Object.values(faults).every((f) => f.length === 0) };
}

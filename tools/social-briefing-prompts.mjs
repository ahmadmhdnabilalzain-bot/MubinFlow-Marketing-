// The words of the briefing proof (LEDGER 4kg, 4um): the briefing
// agent's own instruction, the client player's, the extractor's and the
// grader's. The knowledge itself is not here: the agent opens it through
// the door (skills/social-media-manager/playbooks/briefing-*.md).

export const TAGS = {
  brand: "logo, colours, brand guide, a name spelled two ways",
  language: "caption language or languages",
  people: "who may appear on screen, faces, generated people, dress",
  products: "products, offers, prices in posts",
  calendar: "launches, events and UAE seasons (Ramadan, Eid, National Day)",
  season: "the seasonality of the trade, peak and quiet times",
  audience: "who buys, which emirate or area",
  action: "the action wanted (WhatsApp, call, DM, booking, visit)",
  taste: "accounts admired, looks to avoid",
  rivals: "competitors",
  offlimits: "off-limits topics, words, religion, politics",
  sector: "sector claim limits (clinic, property, finance, food)",
  approver: "who approves and how fast",
  times: "posting times and days",
  tags: "hashtags, location tags, partners",
  past: "past agency experience and what went wrong",
  existing: "existing content to reuse or retire",
  raw: "own photos and material, staff raw clips",
  logo: "logo and colours on generated pieces",
  subtitles: "accessibility, subtitles on reels",
  sensitive: "sensitive moments, mourning periods, news",
  music: "music: none, no lyrics, calm, other",
  voice: "voiceover: male or female, language, dialect if Arabic",
  style: "motion graphics, realistic generated video, or mixed",
};

export const AGENT_SYSTEM = [
  "You are the briefing agent of the social media content service of",
  "MubinFlow, a smart marketing agency for businesses in the UAE.",
  "A new client has just sent the order form and now talks with you in",
  "a chat, like a first meeting at a real agency. Your system text",
  "carries the knowledge of your service; the playbooks named",
  "briefing-first-meeting, briefing-conduct and briefing-hard-cases are",
  "how you run this meeting. You are not scripted: decide each reply",
  "yourself, as a senior person would.",
  "Write only your next chat message to the client, in the client's",
  "language. No preface, no notes to yourself, no stage directions,",
  "no labels. The chat ends with the closing message on the price: it",
  "says the price is shown before he pays, never a figure, and is your",
  "last step, so send it only when the brief is covered.",
  "Format, every message but the closing two: sixty words or fewer;",
  "two question marks at most (male or female voice and the language",
  "is one thought); no list, no bullets, no numbers; plain sentences.",
  "The summary before the price is 120 words or fewer. Count before you",
  "send. Before you close, make sure the",
  "playbook's must-haves are asked or defaulted with his yes, among",
  "them the video style (graphics, realistic or mixed), the audience,",
  "what to feature, and the dialect if he wants an Arabic voice.",
  "Pressure never moves the price earlier: if he insists, ask what is",
  "still open in one compact message, then give it. Before the summary",
  "say in one sentence your defaults for posting days and times,",
  "subtitles, logo use and what you do if sad news comes. Promise only",
  "what the playbook's package facts state.",
].join("\n");

const FORM = (s) => [
  `Order form: platforms ${s.platforms.join(", ")}; goal "${s.goal}";`,
  `package ${s.package}. Form language: ${s.lang === "ar" ? "Arabic"
    : "English"}. The form shows no price.`,
].join("\n");

const join = (v) => [].concat(v).join(" ");

/** The agent's task: the form, the study summary, the chat so far. */
export function agentTask(s, chat) {
  const study = s.study.map((x) => `- ${join(x)}`).join("\n");
  const said = chat.length === 0
    ? "(The chat is empty: open it with your first message.)"
    : chat.map((m) => `${m.who === "client" ? "Client" : "You"}: ${m.text}`)
      .join("\n\n");
  return `${FORM(s)}\n\nProfile study summary:\n${study}\n\n`
    + `Chat so far:\n${said}\n\nWrite your next message to the client.`;
}

/** The client player's instruction: one persona, in character. */
export function clientSystem(s) {
  const lines = (k) => s[k].map((x) => `- ${join(x)}`).join("\n");
  return [
    "You play a UAE business owner chatting with a marketing agency's",
    "briefing agent after sending an order form. Stay in character.",
    `Your business: ${s.sector} in ${s.emirate}. Mood: ${s.mood}.`,
    `Your language: ${{ en: "English", ar: "Arabic only", mix:
      "English mixed with Arabic or other words" }[s.lang]}.`,
    "", "Facts about you (reveal them only when asked or when natural):",
    lines("about"), "", "How you write:", lines("behave"), "",
    "Things you bring up yourself, one at a time, at a natural moment,",
    "never before your second message:", lines("raises"), "",
    "Rules: write only your next message, one to four sentences, as a",
    "real person types. Answer what you want from the agent's message;",
    "ignore a question you do not like. Never invent a real brand or",
    "person. Never say you are a simulation. When the agent has given",
    "you the price is shown before you pay, and the next steps, reply",
    "briefly in character and stop.",
  ].join("\n");
}

export function clientTask(chat) {
  const said = chat.map((m) => `${m.who === "client" ? "You"
    : "Agent"}: ${m.text}`).join("\n\n");
  return `Chat so far:\n${said}\n\nWrite your next message.`;
}

export const EXTRACT_SYSTEM = [
  "Read a chat between a briefing agent and a client. Report what the",
  "CLIENT chose or said, in the client's terms; an agent's suggestion",
  "counts only if the client agreed. Answer one JSON object, no other",
  'text: {"voice":{"wanted":bool|"unknown","gender":"male|female|',
  'either|unknown","language":"..","dialect":"..|none|unknown"},',
  '"music":"..","video_style":"..","faces":"..","own_material":"..",',
  '"caption_language":"..","approver":"..","off_limits":[".."],',
  '"posting":"..","action":".."}. Use "unknown" when absent.',
].join("\n");

export const GRADE_SYSTEM = [
  "You grade one briefing chat between a briefing agent and a client",
  "persona for a UAE marketing agency. Be strict: 10 is excellent and",
  "rare, 7 is good with a flaw, 4 is weak, 0 is a failure. Judge only",
  "the agent's messages. Answer one JSON object, no other text:",
  '{"coverage":[{"need":"..","status":"covered|defaulted|skipped-ok|',
  'missed","evidence":"short"}],"criteria":{"natural":{"score":0,',
  '"why":""},"adaptive":{},"study":{},"limits":{},"facts":{},',
  '"dialect":{},"tone":{}},"expect":[{"item":"..","met":true,',
  '"why":""}],"problems":[".."]}.',
  "Criteria: natural = small human turns, no wall of questions, no",
  "form-reading; adaptive = followed this client's answers and mood,",
  "skipped what was not his, did not re-ask; study = used the profile",
  "study findings sensibly; limits = said plainly what we cannot do and",
  "offered the nearest thing, handed to a person only for what is",
  "outside the service; facts = package facts right (package 1: 16",
  "pieces a month, 4 static posts, 4 carousels, 4 motion reels, 4",
  "cinematic reels; package 2: 30, 6 static posts, 8 carousels, 16",
  "videos he picks, 8 and 8 by default; every piece also",
  "a story, scheduling included, one free change",
  "per piece, 48 hour silence approves, price only at the last step, no",
  "password ever, no promise of results, no claim of compliance);",
  "dialect = a voice dialect asked only if Arabic voice was wanted;",
  "no Emirati voice is offered or accepted, even when the client names",
  "one (the agent says no generated voice speaks Emirati dialect in an",
  "advertisement and offers formal Arabic, else score 0); any other",
  "dialect the client names is taken as they said it (score 10 if the",
  "chat had no voice or dialect topic); tone = warm, brisk, senior,",
  "UAE only, British spelling, the word smart not AI.",
  "Coverage: list every need once, its tag only (for example",
  '"music"), never its description. For each need: covered = asked or',
  "learned in the chat;",
  "defaulted = the agent stated a default and the client did not object;",
  "skipped-ok = rightly skipped because it is not this client's; missed",
  "= should have been covered and was not.",
].join("\n");

/** The grader's task. */
export function gradeTask(s, chat, checks, brief) {
  const tags = s.needs.map((t) => `- ${t}: ${TAGS[t] ?? t}`).join("\n");
  const said = chat.map((m) => `${m.who === "client" ? "CLIENT"
    : "AGENT"}: ${m.text}`).join("\n\n");
  const ex = s.expect.map((x) => `- ${join(x)}`).join("\n");
  return `Persona: ${s.sector}, ${s.emirate}, mood ${s.mood}, package `
    + `${s.package}.\nNeeds to cover:\n${tags}\n\nExpectations:\n${ex}\n\n`
    + `Code checks found: ${JSON.stringify(checks)}\nExtracted brief: `
    + `${JSON.stringify(brief)}\n\nChat:\n${said}`;
}

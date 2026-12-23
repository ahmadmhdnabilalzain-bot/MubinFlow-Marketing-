// Text rules of the chat record: what is noise, what is private, how a long
// line wraps. The record is public, so every message passes through here.
const WIDTH = 80;
const REMINDER = /<system-reminder>[\s\S]*?<\/system-reminder>/g;
// Harness text that arrives in a person's turn: never something they said.
const NOISE = new RegExp('^(Tool loaded\\.$|\\[Image: original'
  + '|\\[Request interrupted|<local-command-|<command-(name|message)>'
  + '|Base directory for this skill:)');

// One text block, or '' when the harness wrote it and not a person.
export function cleanBlock(text) {
  const t = String(text).replace(/\r\n?/g, '\n').replace(REMINDER, '')
    .replace(/^\s*\n/, '').trimEnd();
  return NOISE.test(t.trim()) ? '' : t;
}

const UPLOAD = /\/root\/\.claude\/uploads\/[^/\s"']+\/(?:[0-9a-f]{8}-)?/g;
const EXT = '(?!(?:png|jpe?g|webp|svg|gif)\\b)';
const ID_KINDS = 'session|env|trig|toolu|msg|req|cse|chan|ccpool|org|user|'
  + 'acct|account|file|agent|srvtoolu';

// [kind, pattern, replacement]; the order matters.
const RULES = [
  ['local path', UPLOAD, ''],
  ['session link', new RegExp('(?:https?://)?(?:www\\.)?claude\\.(?:ai|com)'
    + '/(?:code|chat|share|public|artifacts?|project)/[^\\s)\\]>"\'`]+', 'g'),
  '[session link removed]'],
  ['key', /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?(?:-----END[^-]*-----|$)/g,
    '[key removed]'],
  ['key', /\beyJ[\w-]{8,}\.[\w-]{8,}\.[\w-]*/g, '[key removed]'],
  ['bearer', /\bBearer\s+(?=[\w.~+/=-]*\d|[\w.~+/=-]{20})[\w.~+/=-]{8,}/gi,
    'Bearer [key removed]'],
  ['key', new RegExp('\\b(?:sk-|sk_live_|sk_test_|pk_live_|rk_live_|whsec_|'
    + 'ghp_|gho_|ghu_|ghs_|ghr_|github_pat_|glpat-|AKIA|ASIA|AIza|ya29\\.|'
    + 'xox[abeoprs]-|rnd_|rpa_|hf_|r8_|fc-|npm_|nfp_|sbp_|SG\\.|gsk_|tvly-|'
    + 'key-|secret_|whk_)(?=[\\w.-]*\\d)[\\w.-]{12,}', 'g'), '[key removed]'],
  ['key', new RegExp('\\b([\\w-]*(?:key|token|secret|password|passwd))'
    + '(\\s*[=:]\\s*["\']?)(?=[^\\s"\'`\\[]*\\d)[^\\s"\'`\\[]{8,}', 'gi'),
  '$1$2[key removed]'],
  ['email', new RegExp('[\\w.%+-]+@(?:[A-Za-z0-9-]+\\.)+' + EXT
    + '[A-Za-z]{2,}', 'g'), '[email removed]'],
  ['uuid', /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi,
    '[id removed]'],
  ['id', new RegExp(`\\b(?:${ID_KINDS})_(?=[A-Za-z0-9]*[0-9])`
    + '[A-Za-z0-9]{8,}', 'g'), '[id removed]'],
  ['id', /\b(?:srv|dep|tea|dpg|crn|red|evm|exm)-(?=[a-z]*\d)[a-z0-9]{16,}\b/g,
    '[id removed]'],
  ['id', /\ba(?=[0-9a-f]*\d)[0-9a-f]{16}\b/g, '[id removed]'],
  ['id', /\b(account\s*(?:id|number)\s*(?:is\s*|[:=#]\s*))\d[\d-]{5,}\d/gi,
    '$1[id removed]'],
  // Share-tracking marks on video links name the person who shared.
  ['id', /\?si=[\w-]+&/g, '?'],
  ['id', /[?&]si=[\w-]+/g, ''],
  // Long mixed strings; a 40 character lower-case hex is a git commit.
  ['key', new RegExp('(?<![A-Za-z0-9])(?![0-9a-f]{40}(?![A-Za-z0-9]))'
    + '(?=[A-Za-z]*\\d)(?=\\d*[A-Za-z])[A-Za-z0-9]{32,}', 'g'),
  '[key removed]'],
  ['phone', /(?<![\w+])\+\d(?:[\s().-]{0,2}\d){7,14}(?!\d)/g,
    '[phone removed]'],
  ['phone', /(?<![\w.,/-])(?:00)?971[\s-]?\d(?:[\s-]?\d){7,8}(?![\w.,-]?\d)/g,
    '[phone removed]'],
  ['phone', /(?<![\w.,/-])0[2-9]\d?[\s-]?\d{3}[\s-]?\d{4}(?![\w-]|[.,]\d)/g,
    '[phone removed]'],
  ['phone', /(?<![\w.,/-])(?:\(\d{3}\)\s?|\d{3}[-.])\d{3}[-.]\d{4}(?![\w-])/g,
    '[phone removed]'],
  ['local path', /(?<![\w.-])\/(?:root|tmp)(?![\w-])(?:\/[^\s"'`)\]>,;|]*)?/g,
    '[local path]'],
];

// A filed line may have been wrapped inside the word, so a line break (with
// its indent or quote mark) is allowed between any two of its characters.
const BREAK = '(?:\\n[ \\t>]*)?';
// One flat class, so that nested quote marks pass and long text stays quick.
const GAP = '[\\s_>-]+';
const literal = (c) => c.replace(/[.*+?^${}()|[\]\\]/, '\\$&');

function wordRule(word) {
  const body = word.split(/\s+/)
    .map((part) => [...part].map(literal).join(BREAK)).join(GAP);
  return ['private word',
    new RegExp(`(?<![A-Za-z])${body}(?:s)?(?![A-Za-z])`, 'gi'),
    '[another project]'];
}

// Returns a function that removes private things and counts them by kind.
export function makeScrubber(words = []) {
  const rules = [...RULES, ...words.map(wordRule)];
  const counts = {};
  const scrub = (text) => rules.reduce((out, [kind, pattern, to]) => out
    .replace(pattern, (...m) => {
      counts[kind] = (counts[kind] ?? 0) + 1;
      return to.replace(/\$(\d)/g, (_, n) => m[n]);
    }), text);
  return { scrub, counts };
}

// A continuation must not turn into a new list item, heading or quote.
const MARKUP = /^(?:[-*+] |\d+[.)] |#{1,6} |> |\||```)/;

function breakAt(line, min) {
  for (let i = WIDTH; i > min; i -= 1) {
    if (line[i] === ' ' && !MARKUP.test(line.slice(i + 1))) return [i, i + 1];
  }
  for (let i = WIDTH; i > WIDTH / 2; i -= 1) {
    if ('/&?=,;-_|'.includes(line[i - 1])) return [i, i];
  }
  const high = /[\ud800-\udbff]/.test(line[WIDTH - 1]);
  const cut = high ? WIDTH - 1 : WIDTH;
  return [cut, cut];
}

function hang(line) {
  const marker = /^\s*(?:(?:[-*+]|\d+[.)])\s+|(?:>\s?)+)/.exec(line);
  if (marker) {
    return marker[0].includes('>') ? marker[0].trimStart()
      : ' '.repeat(marker[0].length);
  }
  const lead = /^\s*/.exec(line)[0];
  return line.trimStart().startsWith('|') ? `${lead}  ` : lead;
}

export function wrapLine(line) {
  const out = [];
  const indent = hang(line).slice(0, WIDTH / 2);
  let rest = line.trimEnd();
  let min = /^\s*(?:(?:[-*+]|\d+[.)]|>)\s+)?/.exec(rest)[0].length;
  while (rest.length > WIDTH) {
    const [end, next] = breakAt(rest, min);
    out.push(rest.slice(0, end).trimEnd());
    rest = indent + rest.slice(next).trimStart();
    min = indent.length;
  }
  out.push(rest);
  return out;
}

export const wrap = (text) => text.split('\n').flatMap(wrapLine).join('\n');

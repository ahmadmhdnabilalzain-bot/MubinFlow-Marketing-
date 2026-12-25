// The wrong claims about the two social services (LEDGER 4un, 4uo), and
// the exceptions allowed, by file and reason. A rule fires on a paragraph
// or a sentence; an exception names the file, the rule and a phrase.
const NEG = /\b(no|not|never|none|nor|without|neither|makes no)\b/i;
const NUM = '(?:\\d+|one|two|three|four|five|six|seven|eight|nine|ten)';
const OK_COUNT = /^(4|7|four|seven)$/i;
const SUBJECT = '(agency|we|content (package|service)|(this|the) '
  + '(package|service)|package)';
const rx = (src, flags = 'i') => new RegExp(src, flags);

const NO_POST = [
  rx(`\\b${SUBJECT}\\b[^.]{0,50}\\b(does not|do not|doesn't|never|will not`
    + `|won't)\\s+(post|publish)\\b`),
  /\bwe do not post\b/i,
  /\b(content|social)[^.]{0,40}\bno posting\b/i,
  /\bposting is (the |a )?(separate )?scheduling\b/i,
  /(?<!and )\bscheduling service\b/i,
  /\bno account (is|are) connected\b/i,
  /\bcontent[- ]package clients? (gets?|has) no access\b/i,
  /\bcontent package: no access step\b/i,
];

const CONTENT_REPLIES = [
  /\banswers? comments and DMs only on a client/i,
  /\breplies to comments only if the client says yes\b/i,
  /\bon the client'?s yes the agency answers comments\b/i,
  /\breply to comments \(yes or no/i,
];

const noPost = (s) => NO_POST.some((r) => r.test(s));

const contentReplies = (s) => CONTENT_REPLIES.some((r) => r.test(s))
  || (/\bcontent (creation|package|service)\b/i.test(s)
    && /\b(includes?|also|offers?|provides?)\b[^.]{0,30}\brepl(y|ies)\b/i
      .test(s)
    && !NEG.test(s));

const PIECE = '(?:pieces?|items?|(?<!platform )posts?)';
const PER_WEEK = '(?:a|per|each|every)\\s+week';

function weekly(p) {
  if (!/package/i.test(p)) return false;
  const re = rx(`\\b(${NUM})\\s+${PIECE}\\s+${PER_WEEK}`, 'gi');
  for (const m of p.matchAll(re)) if (!OK_COUNT.test(m[1])) return true;
  // the packages sold are 12 and 24 (org/packages.json); these are not
  return /\b(30|20|16|10)[- ]pieces\b/i.test(p)
    || /\btwo (motion-graphics|cinematic) reels\b/i.test(p);
}

const BILL = [
  /(?<!no )\bdeposit\b/i,
  /\bone-off (fee|payment|charge|price|billing)\b/i,
  /\bpay(s|ment)? (per post|on delivery|after delivery)\b/i,
  /\bbalance (on|due|after)\b/i,
  /\b(content|scheduling|package)\b[^.]{0,60}\bAED\s?800\b/i,
];

const billing = (p) => /\bpackage|content (creation|service)|ads management/i
  .test(p) && BILL.some((r) => r.test(p));

const adsPrice = (s) => /\bads (management|service)\b[^.]*\bAED\s?\d/i
  .test(s);

const ADS = /\b(ads management|ads service|campaigns? package)\b/i;
const MAKES = rx('\\b(makes?|schedules?|publishes?|posts?|creates?)\\b'
  + '[^.]{0,30}\\b(organic|posts?|reels?|stories)\\b');
const adsOrganic = (s) => ADS.test(s) && MAKES.test(s) && !NEG.test(s);

const freeChange = (s) => /\bone free (change|revision)\b/i.test(s)
  || /\bscheduling\b[^.]{0,40}\bAED\s?800\b/i.test(s);

const oldName = (s) => /\bcampaigns? package\b/i.test(s);

export const RULES = [
  { id: 'content-no-post', where: 'sentence', test: noPost },
  { id: 'content-replies', where: 'sentence', test: contentReplies },
  { id: 'weekly-count', where: 'paragraph', test: weekly },
  { id: 'billing', where: 'paragraph', test: billing },
  { id: 'ads-price', where: 'sentence', test: adsPrice },
  { id: 'ads-organic', where: 'sentence', test: adsOrganic },
  { id: 'old-name', where: 'sentence', test: oldName },
  { id: 'old-term', where: 'sentence', test: freeChange },
];

/** Exceptions: {file, rule, contains, reason}. */
export const ALLOWED = [
  {
    file: 'skills/social-media-manager/examples/content-calendar-rimal.md',
    rule: 'weekly-count',
    contains: 'the order\'s content package',
    reason: 'a worked calendar whose cadence line counts platform '
      + 'posts and videos a week, not the package count',
  },
];

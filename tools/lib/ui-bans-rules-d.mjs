// More gates for the banned patterns: scroll, forms, dark patterns,
// phone format, blocking scripts (LEDGER 4sd, 4se, 4sh).
import { gate, matches, STYLE, R } from './rules-gate-kit.mjs';

const css = (b) => `<style>\n${b}\n</style>`;

const RAW = R('g', String.raw`>[^<>]*(\*\*[^*\n<]{2,60}\*\*|\[object Object\]`,
  String.raw`|\bundefined\b|\bNaN\b|\{\{\s*\w+\s*\}\})[^<>]*<`);
// In a .tsx file "undefined" is a type, so only a built page is read for it.
const rawMarkup = ({ text, ext }) => matches(text, RAW,
  (m) => `raw markup or a database value in copy: ${m[1]}`,
  (m) => ext === '.html' || !/^(undefined|NaN)$/.test(m[1]));

const scrollHijack = ({ text }) => matches(text,
  R('gi',
    String.raw`locomotive-scroll|\blenis\b|smooth-scrollbar|ScrollS`,
    String.raw`moother|addEventListener\(\s*['"]wheel['"][^)]*\)[\s`,
    String.raw`\S]{0,200}preventDefault`),
  'the native scroll is hijacked');

const hoverState = ({ text }) => {
  const btn = /(^|[\s,}])(button|\.btn|\.button|a\.cta)\b[^{]*\{/.test(text);
  return btn && !/:hover|\bhover:/.test(text) ? [{ line: 1,
    why: 'buttons styled with no :hover state' }] : [];
};

const formFields = ({ text }) => matches(text, /<form\b[\s\S]*?<\/form>/gi,
  'a sign-up or lead form with more than 6 fields', (m) =>
    /type=["'](email|password|tel)|name=["'](email|phone|password)/i
      .test(m[0]) && (m[0].match(
    R('gi',
      String.raw`<(?:input(?![^>]*type=["'](?:hidden|submit|checkbox)`,
      String.raw`))|<select|<textarea`))
    ?? []).length > 6);

const darkPattern = ({ text }) => matches(text, /<input\b[^>]*>/gi,
  'a pre-checked marketing box', (m) => /type=["']checkbox/.test(m[0])
    && /\bchecked\b/.test(m[0]) && /marketing|newsletter|promo|offers|updates/i
    .test(m[0]));

const urgency = ({ text }) => matches(text,
  R('gi',
    String.raw`>[^<>]*(only \d+ (?:spots?|places?|seats?|left)|hurr`,
    String.raw`y|limited time|offer ends|last chance|selling fast)[^`,
    String.raw`<>]*<`),
  (m) => `fake urgency: ${m[1]}`);

const phoneFormat = ({ text }) => matches(text,
  />[^<>]*(\+971\d{8,9}|\b05\d{8}\b)[^<>]*</g,
  'phone number is not grouped as +971 50 123 4567');

const blockingScript = ({ text }) => matches(text,
  /<script\b[^>]*\bsrc=["']https?:\/\/[^>]*>/gi,
  'a third-party script blocks the first paint', (m) =>
    !/\b(async|defer)\b|type=["']module/.test(m[0]));

const gamified = ({ text }) => matches(text,
  /canvas-confetti|react-confetti|\bconfetti\b|\bmascot\b|lottie-confetti/gi,
  'consumer gamification in a B2B workflow');

export const RULES_D = [
  gate('raw-markup', '4sh-40', ['.html', '.tsx'],
    'No raw markdown, nulls or object dumps in copy.', rawMarkup,
    '<p>Your **plan** is ready</p>', '<p>Your plan is ready</p>'),
  gate('scroll-hijack', '4sh-103', ['.html', '.tsx', '.js', '.ts'],
    'The native scroll is kept.', scrollHijack,
    '<script src="locomotive-scroll.js"></script>',
    '<script src="app.js"></script>'),
  gate('hover-state', '4sd-21', ['.css', '.html'],
    'Buttons have a hover state.', hoverState,
    css('.btn{padding:8px}'), css('.btn{padding:8px}\n.btn:hover{opacity:.9}')),
  gate('form-fields', '4sh-126', ['.html', '.tsx'],
    'A first form asks for 6 fields or fewer.', formFields,
    `<form><input name="email">${'<input name="a">'.repeat(8)}</form>`,
    '<form><input name="email"></form>'),
  gate('dark-pattern', '4sh-128', ['.html', '.tsx'],
    'No pre-checked marketing boxes.', darkPattern,
    '<input type="checkbox" name="newsletter" checked>',
    '<input type="checkbox" name="newsletter">'),
  gate('fake-urgency', '4sh-151', ['.html', '.tsx'],
    'No fake urgency.', urgency,
    '<p>Only 2 spots left!</p>', '<p>Book a call this week.</p>'),
  gate('phone-format', '4sh-160', ['.html', '.tsx'],
    'Phone numbers are grouped +971 50 123 4567.', phoneFormat,
    '<a>+971501234567</a>', '<a>+971 50 123 4567</a>'),
  gate('blocking-script', '4sh-162', ['.html'],
    'Third-party scripts do not block the first paint.', blockingScript,
    '<script src="https://cdn.example/chat.js"></script>',
    '<script src="https://cdn.example/chat.js" async></script>'),
  gate('gamification', '4sh-186', ['.html', '.tsx', '.ts', '.js'],
    'No confetti or mascots in a B2B workflow.', gamified,
    { ext: '.js', text: "import confetti from 'canvas-confetti'" },
    { ext: '.js', text: "import { toast } from './toast'" }),
];

// LEDGER 4kl, 4to: "smart", not "AI". The word is allowed only in a
// sentence that says the product integrates with AI tools.
const AI = /(?:\bAI\b|\bA\.I\.|الذكاء الاصطناعي)/;
const INTEGRATES = /integrat|connect|plug|تكامل|يتكامل|ربط/i;
const aiWord = ({ text }) => matches(text,
  />[^<>]*(?:\bAI\b|\bA\.I\.|الذكاء الاصطناعي)[^<>]*</g,
  'the word AI outside a sentence about integrating AI tools',
  (m) => AI.test(m[0]) && !INTEGRATES.test(m[0]));

// LEDGER 4tm: a product is an all-in-one system, never only a CRM or ERP.
const crmOnly = ({ text }) => matches(text,
  R('gi',
    String.raw`>[^<>]*(?:\b(?:only|just|simply|merely)\s+(?:a\s+|an`,
    String.raw`\s+)?(?:CRM|ERP)\b|\b(?:is|as)\s+(?:a|an)\s+(?:CRM|E`,
    String.raw`RP)\b|\bCRM\s+(?:and|&|or)\s+ERP\b)[^<>]*<`),
  'a product described as only a CRM or an ERP');

// LEDGER 4tm: leaner staffing is what the system makes possible, never a
// promised result or a figure.
const promise = ({ text }) => matches(text,
  R('gi',
    String.raw`>[^<>]*(?:\b(?:guarantee[sd]?|promise[sd]?|will (?:c`,
    String.raw`ut|reduce|save|replace))\b[^<>.]{0,50}\b(?:staff|hea`,
    String.raw`dcount|costs?|hours|employees)\b|\b\d{1,3}\s?%\s+(?:`,
    String.raw`fewer|less|faster|more efficient|reduction))[^<>]*<`),
  'staffing or efficiency stated as a promised result or figure');

RULES_D.push(
  gate('ai-word', '4kl', ['.html', '.tsx', '.md'],
    'The word AI is used only to say a product integrates AI tools.',
    aiWord, '<p>Our AI writes your posts.</p>',
    '<p>The system integrates with AI tools.</p>'),
  gate('crm-only', '4tm', ['.html', '.tsx', '.md'],
    'A product is never described as only a CRM or ERP.', crmOnly,
    '<p>It is just a CRM for brokers.</p>',
    '<p>It runs the whole company in one system.</p>'),
  gate('efficiency-promise', '4tm', ['.html', '.tsx', '.md'],
    'No promised staffing result or efficiency figure.', promise,
    '<p>We guarantee fewer staff and lower costs.</p>',
    '<p>Fewer manual steps become possible.</p>'));

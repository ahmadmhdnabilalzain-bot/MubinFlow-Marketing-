// The banned UI patterns as rules (LEDGER 4sd-4sh, 4sz). Each rule has an
// id, the text an agent reads, and how it is enforced: "code" (a detector
// in this module fails the file) or "judge" (a visual, picture or copy
// judge carries it). Docs: docs/standards/ui-bans*.md.
import {
  neonGlow, neonGradient, offBandVoid, pureBlack, svgArt,
} from './ui-bans-look.mjs';
import {
  arabicBody, arabicTracking, bannedFonts,
} from './ui-bans-type.mjs';
import { ACTIVE_GATES } from './rules-gates-ui.mjs';
import {
  decorative3d, directImageCalls, emojiIcons, stockHosts, webglBudget,
} from './ui-bans-media.mjs';

import { MORE } from './ui-bans-more.mjs';
import {
  arabicStock, gradientText, machineWords, vagueButton,
} from './ui-bans-words.mjs';
import {
  itemsOf, itemsTwo, readStd2, readStd3, referencedItems,
} from './ui-bans-items.mjs';

const STYLE_EXTS = ['.html', '.css', '.tsx'];
const MARKUP = ['.html', '.css', '.tsx', '.svg', '.ts', '.mjs', '.js'];
const CODE = ['.html', '.css', '.tsx', '.ts', '.mjs', '.js'];

export const GATES = [
  { id: 'svg-art', items: [61, 62], ledger: '4sf',
    exts: ['.html', '.tsx', '.svg', '.js'],
    text: 'No hand-drawn SVG illustration: an <svg> over 28 px fails.',
    detect: svgArt },
  { id: 'pure-black', items: [23, 44], ledger: '4sh-44', exts: MARKUP,
    text: 'No pure #000000 background; the void is #08080A.',
    detect: pureBlack },
  { id: 'off-band-void', items: [44], ledger: '4sf', exts: MARKUP,
    text: 'Dark voids sit in #070709-#0D0D11; #08080A is the void.',
    detect: offBandVoid },
  { id: 'neon-gradient', items: [41], ledger: '4sh-41', exts: MARKUP,
    text: 'No purple-to-cyan or rainbow gradients.', detect: neonGradient },
  { id: 'neon-glow', items: [41], ledger: '4sh-41', exts: MARKUP,
    text: 'No neon glows: coloured shadows with a blur of 12 px or more.',
    detect: neonGlow },
  { id: 'arabic-tracking', items: [26, 28], ledger: '4sh-26', exts: MARKUP,
    text: 'Never any letter-spacing on Arabic: it breaks the joins.',
    detect: arabicTracking },
  { id: 'arabic-body', items: [25, 36, 37], ledger: '4sh-25', exts: MARKUP,
    text: 'Arabic body text at least 16 px with line-height 1.6 or more.',
    detect: arabicBody },
  { id: 'banned-fonts', items: [22, 31], ledger: '4se-A5', exts: MARKUP,
    text: 'No Roboto (unless a government client), Arial, Times or '
      + 'novelty fonts.', detect: bannedFonts },
  { id: 'stock-photos', items: [65, 73], ledger: '4sg', exts: MARKUP,
    text: 'No stock or free-library photograph hosts.', detect: stockHosts },
  { id: 'emoji-icons', items: [], ledger: '4se', exts: MARKUP,
    text: 'No emoji as icons.', detect: emojiIcons },
  { id: 'decorative-3d', items: [63, 68], ledger: '4sz', exts: CODE,
    text: 'No code-drawn decorative 3D spheres, blobs or orbs.',
    detect: decorative3d },
  { id: 'webgl-budget', items: [67], ledger: '4sh-67', exts: CODE,
    text: 'WebGL pauses off screen, caps DPR at 2, has a reduced-motion '
      + 'fallback.', detect: webglBudget },
  { id: 'image-gateway', items: [], ledger: '4sg', exts: CODE,
    text: 'No direct image-model calls outside the usage gateway.',
    detect: directImageCalls },
];

// Gates from the 200 (ui-bans-more) and the copy gates (ui-bans-words).
const COPY = ['.html', '.tsx', '.jsx'];
GATES.push(...MORE.map((g) => ({ ledger: '4sh', ...g })),
  { id: 'machine-words', items: [142, 143], ledger: '4se-C', exts: COPY,
    text: 'No unlock, elevate, empower, seamless, delve and the like.',
    detect: machineWords },
  { id: 'arabic-stock-phrases', items: [145], ledger: '4se-C', exts: COPY,
    text: 'No stock Arabic phrases that read as translated.',
    detect: arabicStock },
  { id: 'vague-buttons', items: [136], ledger: '4sh-136', exts: COPY,
    text: 'Buttons name the action, never Submit, Click here, OK.',
    detect: vagueButton },
  { id: 'gradient-text', items: [], ledger: '4se-C', exts: STYLE_EXTS,
    text: 'No gradient text on headline words.', detect: gradientText });

// LEDGER 4tn: the register's gates, each with its planted fault in
// tools/rules-gates-ui.test.mjs (ids W-K5 already uses are left out).
GATES.push(...ACTIVE_GATES);

export const RULES = GATES.map(({ id, ledger, text }) => (
  { id, ledger, text, enforced: 'code' }));

// item number of ui-bans-3 -> the gates that carry it
export const GATES_BY_ITEM = new Map();
for (const g of GATES) {
  for (const n of g.items ?? []) {
    GATES_BY_ITEM.set(n, [...(GATES_BY_ITEM.get(n) ?? []), g.id]);
  }
}

// ui-bans-2 B, C and E bullets that code can see: [pattern, gate]
const PART2 = [[/pure black/i, 'pure-black'], [/emoji as icons/i,
  'emoji-icons'], [/At most two families/i, 'fonts-max-two'],
  [/Purple-blue gradient blobs/i, 'neon-gradient'],
  [/Gradient text/i, 'gradient-text'], [/Unlock, elevate/i,
  'machine-words'],
  [/Hand-coded inline SVG/i, 'svg-art'], [/Any <svg> larger/i, 'svg-art'],
  [/Stock phrases/i, 'arabic-stock-phrases'], [/"Submit"/i, 'vague-buttons']];

// Every item with its enforcement; reads the standards on call.
export function allItems() {
  return [...itemsOf(readStd3(), GATES_BY_ITEM),
    ...itemsTwo(readStd2(), PART2), ...referencedItems()];
}

export const STANDARDS = ['docs/standards/ui-bans.md',
  'docs/standards/ui-bans-2.md', 'docs/standards/ui-bans-3.md'];

// The picture question every generated picture and page faces (4se D).
export const GENERATED_QUESTION = 'Would a viewer guess this was '
  + 'generated? A yes fails it; the picture is remade.';

// What a judge of this kind carries: the items code cannot see.
export function judgeCriteria(kind) {
  const own = allItems().filter((i) => i.enforced === 'judge'
    && (i.judge === kind || kind === 'all'));
  return { question: GENERATED_QUESTION, items: own };
}

export const GATE_BY_ID = new Map(GATES.map((g) => [g.id, g]));

// The criteria as text for a judge's task: the question, then the items
// it carries, each cut to a short clause with its id.
export function judgeText(kinds) {
  const items = kinds.flatMap((k) => judgeCriteria(k).items);
  const short = (t) => (t.length > 90 ? `${t.slice(0, 87)}...` : t);
  return [`${GENERATED_QUESTION} Any item below that the work breaks `
    + 'also fails it:', ...items.map((i) => `- ${i.id} ${short(i.text)}`)]
    .join('\n');
}

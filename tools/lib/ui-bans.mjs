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
import { RULE_GATES } from './rules-gates-ui.mjs';
import {
  decorative3d, directImageCalls, emojiIcons, stockHosts, webglBudget,
} from './ui-bans-media.mjs';

const MARKUP = ['.html', '.css', '.tsx', '.svg', '.ts', '.mjs', '.js'];
const CODE = ['.html', '.css', '.tsx', '.ts', '.mjs', '.js'];

export const GATES = [
  { id: 'svg-art', ledger: '4sf', exts: ['.html', '.tsx', '.svg', '.js'],
    text: 'No hand-drawn SVG illustration: an <svg> over 28 px fails.',
    detect: svgArt },
  { id: 'pure-black', ledger: '4sh-44', exts: MARKUP,
    text: 'No pure #000000 background; the void is #08080A.',
    detect: pureBlack },
  { id: 'off-band-void', ledger: '4sf', exts: MARKUP,
    text: 'Dark voids sit in #070709-#0D0D11; #08080A is the void.',
    detect: offBandVoid },
  { id: 'neon-gradient', ledger: '4sh-41', exts: MARKUP,
    text: 'No purple-to-cyan or rainbow gradients.', detect: neonGradient },
  { id: 'neon-glow', ledger: '4sh-41', exts: MARKUP,
    text: 'No neon glows: coloured shadows with a blur of 12 px or more.',
    detect: neonGlow },
  { id: 'arabic-tracking', ledger: '4sh-26', exts: MARKUP,
    text: 'Never any letter-spacing on Arabic: it breaks the joins.',
    detect: arabicTracking },
  { id: 'arabic-body', ledger: '4sh-25', exts: MARKUP,
    text: 'Arabic body text at least 16 px with line-height 1.6 or more.',
    detect: arabicBody },
  { id: 'banned-fonts', ledger: '4se-A5', exts: MARKUP,
    text: 'No Roboto (unless a government client), Arial, Times or '
      + 'novelty fonts.', detect: bannedFonts },
  { id: 'stock-photos', ledger: '4sg', exts: MARKUP,
    text: 'No stock or free-library photograph hosts.', detect: stockHosts },
  { id: 'emoji-icons', ledger: '4se', exts: MARKUP,
    text: 'No emoji as icons.', detect: emojiIcons },
  { id: 'decorative-3d', ledger: '4sz', exts: CODE,
    text: 'No code-drawn decorative 3D spheres, blobs or orbs.',
    detect: decorative3d },
  { id: 'webgl-budget', ledger: '4sh-67', exts: CODE,
    text: 'WebGL pauses off screen, caps DPR at 2, has a reduced-motion '
      + 'fallback.', detect: webglBudget },
  { id: 'image-gateway', ledger: '4sg', exts: CODE,
    text: 'No direct image-model calls outside the usage gateway.',
    detect: directImageCalls },
  // LEDGER 4tn: the register's gates, each with its planted fault in
  // tools/rules-gates-ui.test.mjs.
  ...RULE_GATES,
];

export const RULES = GATES.map(({ id, ledger, text }) => (
  { id, ledger, text, enforced: 'code' }));

export const GATE_BY_ID = new Map(GATES.map((g) => [g.id, g]));

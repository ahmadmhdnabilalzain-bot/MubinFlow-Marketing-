// LEDGER 4tp: the words a picture prompt may not hold, checked on the
// plan before any model is called, so a banned picture is never made.
// `promptFaults(prompt)` returns [{ rule, why }]; the pre-make gate
// (tools/lib/pre-make.mjs) calls it with the prompt of every plan.
const R = (flags, ...parts) => new RegExp(parts.join(''), flags);
const RULE = (rule, re, why) => ({ rule, re, why });

export const PROMPT_RULES = [
  RULE('stock', R('i',
    String.raw`\bstock (photo|image|footage|picture)s?\b|shuttersto`,
    String.raw`ck|getty ?images|unsplash|pexels|istock|freepik|adob`,
    String.raw`e stock`),
    'no stock or free-library photograph (4sg)'),
  RULE('flat-art', R('i',
    String.raw`corporate memphis|flat (geometric )?(vector|illustra`,
    String.raw`tion)|wireframe|grey (blocks|boxes)|placeholder (box`,
    String.raw`|rectangle)s?`),
    'no flat vector art or wireframe placeholders (4sf)'),
  RULE('glossy-3d-icon', R('i',
    String.raw`glossy 3d|3d icons?\b|cartoon(ish)? megaphone|floati`,
    String.raw`ng rocket|plastic (check ?mark|tick)|clip-?art|isome`,
    String.raw`tric icon`),
    'no glossy 3D stock icons (4sd)'),
  RULE('cliche-people', R('i',
    String.raw`(smiling|laughing|happy) (business )?(team|people|co`,
    String.raw`lleagues|group)[^.]{0,40}laptop|handshake|pointing a`,
    String.raw`t (a |the )?laptop|headset agent|chess piece|puzzle `,
    String.raw`piece|light ?bulb|rocket launch`),
    'no stock-photo clichés (4se)'),
  RULE('generator-look', R('i',
    String.raw`teal[- ]and[- ]orange|lens flare|dreamy haze|everyth`,
    String.raw`ing bokeh|hdr look|over-?saturated`),
    'no default generator look (4se)'),
  RULE('smart-cliche', R('i',
    String.raw`glowing brain|circuit ?board|neural network|\brobots`,
    String.raw`?\b|magic wand|sparkles?|\borb\b`),
    'no glowing brains, circuits, robots or sparkles for "smart" (4se)'),
  RULE('baked-text', R('i',
    String.raw`\b(text|lettering|caption|headline|signage|slogan) (s`,
    String.raw`aying|reading|that says|reads)|written on it|with th`,
    String.raw`e words`),
    'no text baked into a picture (4se)'),
  RULE('arabic-in-picture', R('i',
    String.raw`[\u0600-\u06ff]|arabic (text|calligraphy|lettering|s`,
    String.raw`cript)`),
    'no Arabic in a picture; set it as live text (4mn)'),
  RULE('logo-drawn', /\blogos?\b|wordmark|monogram|brand mark/i,
    'an image model draws no logo, wordmark or letters (4ta; 5be: '
    + 'a symbol alone is asked)'),
  RULE('close-face', R('i',
    String.raw`close-?up (portrait|face)|headshot|portrait of (a |a`,
    String.raw`n )?(man|woman|person|ceo|founder)|\bselfie\b`),
    'no close-up face standing for a real person or business (4sh 80)'),
  RULE('mixed-style', R('i',
    String.raw`\b(cartoon|anime|comic|pixel art|clay ?mation|vector`,
    String.raw` flat)\b`),
    'no cartoon or mixed illustration style (4sh 74)'),
  RULE('watermark', /watermark|getty|shutterstock logo/i,
    'no watermarked picture (4sh 73)'),
];

const NEGATED = R('gi', String.raw`\b(?:no|without|avoid|never|not)\b`,
  String.raw`[^,.;]*`);

/** Faults in one picture prompt, as [{ rule, why }]. A clause such as
 * "no text, no logos" asks for the absence of the thing, so it is read
 * out before the words are tested. */
export function promptFaults(prompt) {
  const text = String(prompt ?? '').replace(NEGATED, ' ');
  return PROMPT_RULES.filter((r) => r.re.test(text))
    .map(({ rule, why }) => ({ rule, why }));
}

/** Samples for the test: a prompt that breaks each rule. */
export const PLANTED = {
  stock: 'a stock photo of a desk',
  'flat-art': 'a flat vector illustration of a city',
  'glossy-3d-icon': 'a glossy 3D icon of a megaphone',
  'cliche-people': 'a handshake over a table',
  'generator-look': 'a street in teal and orange grade',
  'smart-cliche': 'a glowing brain made of light',
  'baked-text': 'a poster with the words SALE',
  'arabic-in-picture': 'a sign in arabic calligraphy',
  'logo-drawn': 'a logo for a bakery',
  'close-face': 'a close-up portrait of a woman',
  'mixed-style': 'a cartoon of a shop',
  watermark: 'a picture with a watermark across it',
};
export const CLEAN = 'studio-lit pastry on travertine, soft window light, '
  + 'shallow depth, warm neutral grade, wide frame';

// What the copywriter is told for this call, beyond the standing rules:
// only the guides the asked forms and the order's goal need. Plain text
// appended to the writer's task.
import { HOOK, IDEA } from './social-idea.mjs';
import { languagesOf, namesOf } from './social-languages.mjs';
import { TITLED, noTitleAsked } from './social-genfilm-title.mjs';
import { PEOPLE_LINES } from './makers-own.mjs';

const FILM = 'For the `film` piece: kind "reel" with `film`, no `motion`. '
  + 'Build it on one idea with a beginning, a turn and an end: the first '
  + 'shot earns the next, the brand name arrives where the idea pays off.';

// the answer's shape, as the film's own checks read it: not craft
const filmShape = (langs) => '`film` is '
  + '{ speaker?, shots, prepared, title? }.\n'
  + '- `shots`: each { scene, seconds, line? }. `scene` is the place, the '
  + 'subject and the light in English words, no words on screen; `seconds` '
  + 'is 3 to 8; the film is at most 60. One shot at most carries `line`, '
  + 'the words spoken, 2.5 words a second at most.\n'
  + '- `speaker`, when a shot has a `line`: { look, voice: { language } }; '
  + '`look` is one sentence on an invented adult in modest dress, '
  + `\`language\` ${langs.map((l) => `"${l}"`).join(' or ')}. Name no `
  + 'voice id.\n'
  + '- No `dub`: it is refused.\n'
  + '- A film past one take may give `script` (beats: words of a scene, or '
  + '{ scene, line?, seconds? }) and a whole `seconds`, in place of '
  + '`shots`.\n'
  + '- Optional: `place`, `guest` { look }, and on a shot `with` '
  + '["speaker", "place", "guest"], `endsOn` "plate" or "speaker", or '
  + '`extends`: true (a silent shot that carries the one before on).\n'
  + '- `prepared`, every part in words, no file names (files are made '
  + 'later): `aspect`: "9:16"; '
  + '`beatSheet` { kind: "social", pace } or { kind: "trailer" or '
  + '"launch", acts: [{ act, shots: ["s1"], secondsAShot }] }; `story` '
  + '[{ line, place }]; `look` { light, colour, lens, texture }; '
  + '`storyboard` [{ beat, who, size, camera }]; `cast` [{ role }] and '
  + '`clothes` [{ who, wear }], or { none: why } with no people; `places` '
  + '[{ name }]; `props` [{ name, use }] or { none: why } with no product; '
  + '`testTake` is made later, so leave it out.\n'
  + '- `shotList`, one a shot: { shot: "s1", action, camera, lens, '
  + 'framing: "close-up", "medium" or "wide", person: true or false, '
  + 'placement (where each person stands, when `person`), sound: { music: '
  + '"none", speech: the words or "none" }, refs: [{ name, job }], '
  + 'blender: { none: why }, model: "muse_video_2_0" (the default, 4 '
  + 'seconds at least) or "happy_wan", reason }.'
  + ' People moving fast or a travelling camera need a Blender version, '
  + 'which no seat can make yet: keep the camera still or slow.';

const LAID = 'Our own designer lays the piece out from your words, '
  + 'the client\'s colours and wordmark and their filed product screens: '
  + 'leave `family` and every other layout option out of `design`. The '
  + 'wordmark is added to every frame, so a headline does not repeat the '
  + 'brand name unless the idea needs it there.';

const PEOPLE = 'A scene may show a person: then set `design.people` to '
  + '{"who","sex","age","dress"} of the main person: sex man or woman, age '
  + '21 or more, dress one of smart-modest, casual-modest, headscarf, '
  + 'apron. A slide about another main person carries its own `people` '
  + 'with the same fields; other people are described in the scene. They '
  + 'are invented, adult, never named or like anyone real; '
  + 'their face may be seen, and a feeling on it carries the moment. '
  + `${PEOPLE_LINES} `;

const carousel = (langs) => 'For the carousel: kind "carousel" with '
  + '`design` as '
  + '{"copy","slides"}. `copy` is the cover: a headline that makes the '
  + 'reader swipe. `slides` are the later frames, three to six, each '
  + (langs.length > 1 ? '{"en":{"headline","body"},"ar":{...}}'
    : `{"${langs[0]}":{"headline","body"}}`) + ': the next beat of the '
  + 'same story, and the last one closes the idea. A slide may carry its '
  + 'own `picture` beside its words, one more moment of the same scene '
  + 'with the same people, place and light (it is made from the cover\'s '
  + 'picture, so say only what changed): at least half of them do. The '
  + 'rest show a product screen, only where it is the proof (its id '
  + 'from `productScreens` in the slide\'s `screen`), or words alone. '
  + 'Never a list of features, never the same frame twice. At most two '
  + 'slides show a screen, never two in a row, and each screen shows just '
  + 'what its words say. '
  + PEOPLE + LAID;

const STATIC = 'For the static post: kind "post" with `design` as '
  + '{"copy"}. One headline of a few words that carries the idea and '
  + 'reads at thumb size, one short supporting line in `body` if it adds '
  + 'something the headline does not. The picture is one specific, '
  + 'art-directed moment (name the subject, the light, the lens and the '
  + 'calm space left for the words), never a laptop on a desk or a '
  + 'skyline by habit. ' + PEOPLE + LAID;

const motion = (langs) => 'For the motion piece: kind "reel" with `motion`, no '
  + '`film`. Words in motion carry the idea: a hook readable in the '
  + 'first second, one turn, then the brand name. Use few words, large, '
  + `each held long enough to read in ${namesOf(langs, ' and in ')}. `
  + 'It takes the '
  + 'same look as the still pieces: the client\'s ground, ink and one '
  + 'accent, large type, much empty space.';

// examples show the craft in other trades: never a line or a picture to
// reuse for this client
const EXAMPLES = {
  still: ['A dental clinic whose patients fear waiting: "Your chair is '
    + 'ready at nine", one empty chair in morning light.',
  'A logistics firm whose buyers chase drivers by phone: "Stop asking '
    + 'where it is", one parcel label, very close.',
  'A school uniform shop before term: "One visit, the whole year", a '
    + 'folded stack seen from above.'],
  set: ['A facilities company, one night in a tower: a lit floor, the '
    + 'fault, the fix, the quiet morning, then the name.',
  'A catering kitchen: the order at dawn, the pass, the lid closing, the '
    + 'table at noon; one line a frame.'],
  moving: ['A car wash app: one sentence loses a word each beat until '
    + 'only the promise the brief allows is left.',
  'A law office: a thick stack thins to one signed page as the words '
    + 'arrive.'],
  filmed: ['A florist: a hand hesitates over a phone, the door bell, the '
    + 'face we never see lowers into the flowers.',
  'A gym: one shoe lace tied in the dark; the lights come on as the '
    + 'first line is spoken.'] };

const examples = (k) => 'How the craft looks in other trades (none is '
  + 'for this client; copy no line, subject or picture from them):\n- '
  + EXAMPLES[k].join('\n- ');

const COLOURS = 'The brief field `brandColours` holds the client\'s '
  + 'ground, ink and accent: the picture, the scenes and the design sit '
  + 'in that palette and light (name colours in words in a scene).';

const OFFER = 'The brief field `offer` is what this business does: the '
  + 'idea grows from it, and claims nothing beyond it.';

const RULES = 'The brief field `claimRules` holds the client\'s rules on '
  + 'claims: obey each one that bears on a social post; those about '
  + 'their website ask nothing of you.';

const AWARENESS = 'The goal is brand awareness: find one idea people will '
  + 'remember with the brand name on it, specific to this business. No '
  + 'hard sell, no lead form, no demo booking as the main line. The '
  + 'pieces of one order are one campaign: the first sets one idea that '
  + 'a still, a carousel, a motion film and a filmed scene can each '
  + 'carry, and the later ones keep it; a rule against repeating an '
  + 'idea is about earlier orders.';

const POSITIONED = 'The brief field `positioning` says who buys, what '
  + 'they use today, what that costs them and why this client is stronger: '
  + 'write for that buyer and show the contrast. A line that only lists '
  + 'features is weak. Name no rival, use no superlative its `proof` does '
  + 'not hold, and say nothing its `notYet` lists.';

const MUST_NOT = 'The brief field `mustNotSay` is what the client has '
  + 'forbidden: none of it in any caption, picture, script or design.';

// what the writer is told of the title (5ax): the asked field and which
// film kind calls for it, or that the client wants none
const titleGuide = (brief) => noTitleAsked(brief)
  ? 'The client asks for no title: write no `title` in `film`.'
  : 'A film may carry `film.title` = { words (32 characters at most), sub?, '
    + 'style: "trajan", "futura", "helvetica" or "univers", brand: { '
    + 'primary, accent } (the client\'s colours, #RRGGBB), mark?: { words, '
    + 'sub? }, cards?: [{ shot (2 or later), words, sub? }], closing?: { '
    + 'words, sub? } }. A film whose beat sheet is '
    + `${TITLED.join(' or ')} must carry it; a social film need not. The `
    + 'title is drawn over the film\'s last seconds in the shape of its '
    + 'platform, with a deep hit where it lands, so leave that time calm; '
    + 'pieces never overlap.';

/** The guides of a piece already written, for its repair or change. */
export const guidesOfPiece = (p, brief) => guidesFor([p.film ? 'film'
  : p.motion ? '`motion`' : `kind ${p.kind}`], brief);

/** The text to append for `forms` (the asked forms, in words) and the
 * brief; '' when nothing applies. */
export function guidesFor(forms, brief) {
  const all = (forms ?? []).join(' ');
  const out = [];
  const langs = languagesOf(brief);
  if (forms?.length || brief?.facts) out.push(IDEA, HOOK);
  if (/aware/i.test(brief?.goals ?? '')) out.push(AWARENESS);
  if (brief?.mustNotSay?.length) out.push(MUST_NOT);
  if (brief?.claimRules?.length) out.push(RULES);
  if (brief?.offer) out.push(OFFER);
  if (brief?.positioning) out.push(POSITIONED);
  if (brief?.brandColours) out.push(COLOURS);
  if (/kind post/i.test(all)) out.push(STATIC, examples('still'));
  if (/`motion`/i.test(all)) out.push(motion(langs), examples('moving'));
  if (/carousel/i.test(all)) out.push(carousel(langs), examples('set'));
  if (/film/i.test(all)) out.push(FILM, filmShape(langs), examples('filmed'),
    titleGuide(brief));
  return out.length ? `\n\n${out.join('\n\n')}` : '';
}

// What the walk of tools/talk-returned.test.mjs looks for, road by road:
// `maker`, the text that marks the prompt of the maker's seat, and `work`,
// what the stand-ins made and the ruling refused. A road of another branch
// is named under WAITING, which is empty when step 2 ends.

export const WAITING = {
  'brief-arabic': 'claude/w-talks-copy',
  'ruled-brief-arabic': 'claude/w-talks-copy',
  'card-preview': 'claude/w-talks-release',
  'ruled-preview': 'claude/w-talks-release',
  'build-compare': 'claude/w-talks-d',
  'page-review': 'claude/w-talks-d',
  'contact-check': 'claude/w-contact-check',
  'chat-reply': 'claude/w-chat-reply',
};

const road = (maker, ...work) => ({ maker, work });
const TAKE = /The manager ruled on your piece/;

export const ROADS = {
  'app-look': road(/Your page was returned/, 'D a, take 3'),
  'arabic-pass': road(/You correct Modern Standard Arabic/, 'حدّثنا عن'),
  'comment-reading': road(/You read one comment a client wrote/,
    'make the photo bigger'),
  'concept-edit': road(/meticulous copy and brand editor/, 'Baked before the city'),
  'direction': road(/You plan one campaign/,
    'Bread arrives before the first guest'),
  'film-seats': road(/Write the shooting script/, 'Bread comes out'),
  'guide-dropped': road(/A manager ruled that what you wrote/,
    'The page gave no numbers'),
  'guide-research': road(/A manager ruled that what you wrote/,
    'Use the pacing of the nearest guide'),
  'interaction-trial': road(/Make the page/, '<p>page 3</p>'),
  'interface-beat': road(TAKE,
    'Our piece, as published.'),
  'lettering-judge': road(/is to be drawn as lettering/, '<svg'),
  'media-review': road(/film-editor/, 'a.png'),
  'module-review': road(/Write one TypeScript module/, "document.title"),
  'opening-note': road(/name: creative-director/,
    'The room is the cover'),
  'pair-judge': road(TAKE, 'a.png'),
  'read-back': road(/a seat independent of the account/, 'A site.'),
  'ruled-arabic-gate': road(/does not accept what was done/, 'حدّثنا عن'),
  'ruled-field-repair': road(/You repair one passage/, 'approved UAE'),
  'ruled-ideas': road(/Start from the buyer/, 'set 1 line 1'),
  'screen-choice': road(/"seat":"choose"/, 'The views home'),
  'site-legal': road(/The writer is not content with your edit/, 'edit'),
  'studies-choice': road(/name: creative-director/,
    'which moment comes first'),
  'study-sheet': road(/The ruling on the reel sheets/, 'Reel 1 sheet'),
  'templates-beat': road(TAKE, 'weak type', 'ours-desktop.png'),
};

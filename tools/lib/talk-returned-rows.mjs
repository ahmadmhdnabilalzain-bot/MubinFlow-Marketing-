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
  // no maker prompt is reached by the probe: not walked at the seat yet
  // after two paid makes only a person's release buys a take; that act is
  // written there, and these are walked at its take once it is in
  'make-judge': 'claude/w-made-talk-silent',
  'picture-judge': 'claude/w-made-talk-silent',
  'people-judge': 'claude/w-one-row-n',
};

const road = (maker, ...work) => ({ maker, work });
const TAKE = /The manager ruled on your piece/;
const WRITER = /your document cannot stay as it is/;
const REWORKS = /what you wrote cannot stay as it is/;

export const ROADS = {
  'approval-consult': road(/"copy-deliverable",\[/, 'the first draft'),
  'approval-return': road(/"copy-deliverable",\[/, 'I cut what I could'),
  'cards-drop': road(/Your cards below were dropped/,
    'See the work before you read'),
  'cards-review': road(/rule-read","step":"adjust/, 'card-p-4'),
  'concept-bar': road(/Senior copywriting knowledge/, 'Fresh each day'),
  'concept-judge': road(/## Rules that bind you/,
    'One suite, shown plainly.'),
  'copy-review': road(/"Home","The heading/, 'version 4'),
  'document-sheet': road(/You write the fact sheet/, 'It files post too'),
  'film-bar': road(/"film-editor","answer"/, 'film.mp4'),
  'interaction-score': road(/senior of a UAE marketing agency planning/,
    'press that opens a room'),
  'loop-review': road(/Apply every adjustment/, 'shorter'),
  'make-return': road(/Rules that bind you/, 'the document client-brief'),
  'open-talk': road(/"agent":"copywriter"/, 'How long may the hero line'),
  'rule-read': road(/Ours, marked live/, 'Ours, marked live.'),
  'ruled-approval-seats': road(/"copy-deliverable",\[/, 'The hero line.'),
  'ruled-hand-over': road(WRITER, 'The refused line of the document.'),
  'ruled-carried': road(/held\/x still stands/, 'the ring is clipped'),
  'ruled-talk-shelf': road(TAKE, 'I moved it.'),
  'second-read': road(/"sop",\[/, 'I cut what I could'),
  'stranger-buyer': road(/"business":"Kestrel Bakery"/,
    'Loaves are at your door by six'),
  'wish-check': road(/"caption":"Come/, 'Come and see it'),
  'app-look': road(/Your page was returned/, 'D a, take 3'),
  'arabic-pass': road(/You correct Modern Standard Arabic/, 'حدّثنا عن'),
  'comment-reading': road(/You read one comment a client wrote/,
    'make the photo bigger'),
  'concept-edit': road(/meticulous copy and brand editor/,
    'Baked before the city'),
  'direction': road(/You plan one campaign/,
    'Bread arrives before the first guest'),
  'film-seats': road(/Write the shooting script/, 'Bread comes out'),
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
  'ruled-used': road(/what you wrote cannot stay/, 'the menu is hidden'),
  'ruled-app-judging': road(/"job":"APP-1"\}/, '"screen":"states"'),
  'ruled-copy-command': road(/^\["Home",/, '"heading":"H"'),
  'screen-choice': road(/"seat":"choose"/, 'The views home'),
  'site-legal': road(/The writer is not content with your edit/, 'edit'),
  'site-return': road(WRITER, 'The refused line of the document.'),
  'studies-choice': road(/name: creative-director/,
    'which moment comes first'),
  'study-sheet': road(/The ruling on the reel sheets/, 'Reel 1 sheet'),
  'templates-beat': road(TAKE, 'weak type', 'ours-desktop.png'),
};

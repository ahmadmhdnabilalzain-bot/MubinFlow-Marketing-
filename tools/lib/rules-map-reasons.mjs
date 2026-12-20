// Why a row stays `review` (LEDGER 4tn: as few as possible). Each key
// is a sentence a reviewer can act on; the lead reads every one.
export const REASONS = {
  taste: 'a reviewer must see it: composition, balance or feel is '
    + 'judged by eye, and no measure of it is agreed',
  hierarchy: 'a reviewer must see that the visual hierarchy reads '
    + 'clearly: what is first, second and third is a judgement',
  copy: 'a reviewer must read the wording for meaning, tone and '
    + 'clarity; a word list cannot tell a good sentence from a bad one',
  arabic: 'a fluent reader of UAE Arabic must read it: natural, '
    + 'unstiff phrasing cannot be measured by a script',
  meaning: 'a reader who knows the UAE must read it: the meaning or '
    + 'association of a mark or phrase is not in the file',
  motion: 'a reviewer must watch it move: pacing, continuity and '
    + 'feel are not in a still or in the source',
  behaviour: 'the rule is about what a running flow does; it needs a '
    + 'scripted browser run of the flow, not a scan of the source',
  device: 'it needs a real device or screen; the report names the '
    + 'gap while paid real-device testing is the owner\'s call (4sj)',
  offsite: 'the work is off the site (profiles, posts, outreach): '
    + 'the client approves it and a person confirms it was done',
  process: 'a working practice: shown by the brief and the report, '
    + 'not by any output file',
  strategy: 'a planning judgement: a reviewer reads the plan and the '
    + 'client\'s sector to decide if it holds',
  facts: 'a person must check the claim against its source: only they '
    + 'can tell a true figure or a real person from an invented one',
  brand: 'a reviewer must hold it against the client\'s own brand and '
    + 'competitors: sameness and fit are not measurable',
  'picture-look': 'a reviewer must look at the picture: skin, hands, '
    + 'light and style faults are seen, not counted',
  'logo-look': 'a reviewer must look at the mark: shape, balance and '
    + 'optical fit are seen at size, not computed',
  'card-look': 'a reviewer must look at the card: balance, focal '
    + 'point and taste are seen on the printed face',
  guidance: 'guidance to an agent: the door hands it over (tested), and '
    + 'whether the work obeys it is judged by the reviewers',
  judge: 'a judging criterion: a held judge scores it (judging hold, '
    + '4ts), so it is read, not computed',
  legal: 'a person must verify a licence or a legal fact against its '
    + 'source; nothing in the files shows it',
};

// The team: real roles from the agency's org chart. Copy is plain
// and factual; replace it with the client's own when reusing.
export type Group = 'Strategy' | 'Craft' | 'Delivery';

export interface Member {
  id: number; name: string; group: Group;
  line: string; detail: string; next: number;
}

export const TEAM: Member[] = [
  { id: 1, name: 'Marketing strategist', group: 'Strategy', next: 2,
    line: 'Reads the market, sets the positioning and the targets.',
    detail: 'Starts with the market: who buys, who else sells to them, '
      + 'and what the business can honestly promise. The output is a '
      + 'positioning, a short list of objectives and the figures that '
      + 'will show progress each month.' },
  { id: 2, name: 'Creative director', group: 'Strategy', next: 3,
    line: 'Turns the strategy into a brief and a campaign idea.',
    detail: 'Writes the creative brief, chooses the campaign idea and '
      + 'keeps the brand identity consistent, so every other '
      + 'specialist builds on the same page.' },
  { id: 3, name: 'Copywriter', group: 'Craft', next: 4,
    line: 'Writes the voice, the captions and the ad variants.',
    detail: 'Sets the brand voice and writes in it: captions, search '
      + 'and social ad variants, landing pages. English is written '
      + 'first and handed on for the Arabic edit.' },
  { id: 4, name: 'Arabic editor', group: 'Craft', next: 5,
    line: 'Edits Arabic for the Gulf reader.',
    detail: 'Keeps a brand sheet of names, register and numerals, and '
      + 'the words a brand never uses. Edits Arabic so it reads as '
      + 'written for the Gulf, not translated into it.' },
  { id: 5, name: 'Colourist', group: 'Craft', next: 6,
    line: 'Fixes flat, crushed or washed-out footage.',
    detail: 'Checks range and legibility, matches exposure between '
      + 'clips and grades so a film still holds up on a phone in '
      + 'daylight.' },
  { id: 6, name: 'Social media manager', group: 'Delivery', next: 7,
    line: 'Plans platforms and calendars, from video to carousels.',
    detail: 'Chooses the platforms, builds a calendar that covers the '
      + 'whole funnel and keeps short video, carousels and trends '
      + 'moving on schedule.' },
  { id: 7, name: 'Community manager', group: 'Delivery', next: 8,
    line: 'Answers the audience: comments, reviews, messages.',
    detail: 'Replies to the client’s audience on social media, '
      + 'Google reviews and direct messages, in the brand’s voice '
      + 'and within the rules agreed at onboarding.' },
  { id: 8, name: 'Account manager', group: 'Delivery', next: 1,
    line: 'Speaks for the client inside, and for us outside.',
    detail: 'Owns the relationship. Carries the client’s wishes to '
      + 'the team and the team’s work back to the client, and '
      + 'keeps both honest about scope and dates.' },
];

export function row(m: Member): string {
  return `<a class="tile" href="#/team/${m.id}" data-id="${m.id}"
    data-group="${m.group}" data-light data-cursor="Open">
    <span class="nm">${m.name}</span>
    <span class="kd">${m.line}</span>
    <span class="mr">${m.group}</span></a>`;
}

export function detail(m: Member): string {
  const next = TEAM.find((t) => t.id === m.next) as Member;
  return `<article class="detail">
    <a class="back" href="#/" data-cursor="Back">&larr; The whole team</a>
    <div class="detail__hero">
      <p class="group">${m.group}</p><h2>${m.name}</h2></div>
    <p class="detail__text">${m.detail}</p>
    <p class="detail__next">Hands the work to
      <a class="link" href="#/team/${next.id}"
      data-cursor="Open">${next.name}</a>.</p></article>`;
}

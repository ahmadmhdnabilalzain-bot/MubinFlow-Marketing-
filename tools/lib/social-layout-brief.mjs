// What the design agent is told: the schema of a design document, the
// craft it is held to, and this one order's words, picture and screens.
import { languagesOf } from './social-languages.mjs';
export const RULES = 'You are the graphic designer of this order. Lay '
  + 'out this one piece for this one client. You write no words: the '
  + 'copy is fixed, and you only place it. Answer one JSON object, a '
  + 'design document, and nothing else.';

const schema = (s, height, mirrors) => `The document: {"v":1,
"face":"sans"|"plex",
"frames":[{"ground":"dark"|"panel"|"light"|"accent",
"picture":{"source","box":{x,y,w,h},"crop":[x,y,w,h],"radius":0-48,
"scrim":"top"|"bottom"|"start"|"full","shadow":true} (optional),
"text":{"box":{x,y,w,h},"valign":"top"|"middle"|"bottom",
"align":"start"|"center","accentWords":0-4,
"stack":[{"slot":"kicker"|"headline"|"support"|"figure","size",
"weight":400-800,"tone":"auto"|"muted"|"accent"|"light"|"dark","gap"}]},
"mark":{"corner":"top-start"|"top-end"|"bottom-start"|"bottom-end",
"size":26-56},"rule":{x,y,w,h} (optional)}]}
Canvas: 1080 x ${height} px. x counts from the edge where reading starts${
  mirrors ? `,
so the Arabic frame mirrors itself` : ''}. Words and the mark stay 72 px inside
every edge; a picture may bleed off the canvas. Sizes: headline 64-230
(cover 92 or more, at least 1.9 times the support), support 32-52,
kicker 28-40, figure 28-320 (the frame's number). Keep 40 px between the
words and the wordmark. ${s}`;

const CRAFT = `The bar is the work of the best global technology brands:
one idea a frame, very large type, generous empty space, a strict grid,
the accent colour used once. The product is shown as the real screen,
cropped to the few cards that prove the headline, large enough to read
on a phone, never
in a fake device. It must show the very thing the frame's words name: a
phrase about quick actions needs the quick actions in the crop. Take the
full width of a card, and as many cards as the space holds. In a carousel
the code lays every screen from one height, edge to edge with the words,
as the first frame with a screen has them, so set that one with care and
leave no band empty. Crop round whole cards: the exact
edges are then set for you in the nearest empty space, and the box takes
the crop's shape. A screen's example label is drawn for you directly
under it: leave 100 px free there. Words never lie over a screen. Over a
photograph, set words on its calm part or behind a scrim, and choose a
ground that matches the photograph's tone. A photograph fills the frame
or most of it, so the scene is felt before the words are read. Words, scrim and
wordmark never cover a head, a face or the thing the story turns on:
move the crop, or set the words elsewhere. Never a template look: no
centred-title-over-gradient, no badge, no icon row, no decoration without
a job. A carousel is one set: one wordmark corner and size, one type
face, a rhythm that changes from frame to frame and closes on the name.`;

const screenLine = (s) => `- screen:${s.id}: ${s.shows}${s.width
  ? ` (${s.width} x ${s.height})` : ''}`;

// a frame's words, and the scene photographed for it when it has one
const frameLine = ({ picture, screen, monitors: _m, ...c }, i) => `Frame ${
  i + 1}: ${
  JSON.stringify(c)}${picture ? ` Its own photograph (source "photo", `
  + `photograph-of-frame-${i + 1}.png) shows: ${picture}` : ''}${screen
  ? ` It shows screen:${screen}.` : ''}`;

/** The task of one design call. `faults` are the last try's. */
export function layoutTask({ brief, kind, picture, frames, height,
  screens, notes, standing, faults, previous, idea, thread,
  languages = languagesOf() }) {
  const said = faults?.length ? `\n\nYour last document was refused. Fix `
    + `exactly this:\n- ${faults.join('\n- ')}\nIt was:\n${previous}` : '';
  const shots = screens.length ? `Product screens (their pictures follow `
    + `the photograph; crop in fractions of each):\n${screens
      .map(screenLine).join('\n')}`
    : 'No product screen is filed: use the photograph or type alone.';
  return [schema(`The wordmark is drawn by the renderer.`, height,
    languages.includes('ar')), CRAFT,
    `Client: ${JSON.stringify({ business: brief.business,
      sector: brief.sector, goals: brief.goals, tone: brief.tone })}`,
    ...(idea ? [`The campaign idea: ${idea}`] : []),
    ...(thread ? ['One accent line, drawn by the renderer, runs across '
      + `every frame between y ${height - 170} and ${height - 126} and ends `
      + `in a chair on the last: keep every words box and every screen above `
      + `y ${height - 172}.`] : []),
    `This piece is a ${kind} of ${frames.length} frame(s). The `
    + `photograph of frame 1 (first picture, source "photo") shows: ${
      picture} On a later frame "photo" is that frame's own photograph.`,
    frames.map(frameLine).join('\n'), shots,
    ...(notes ? [`This is a new round: ${notes}`] : []),
    ...(notes && standing ? ['The design as it stood, where the frames '
      + 'still match: keep what was not faulted, and answer every point '
      + `above.\n${JSON.stringify(standing)}`] : [])].join('\n\n') + said;
}

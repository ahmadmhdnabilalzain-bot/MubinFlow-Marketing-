# What a study of a reference website must hold (rule 5aj)

The owner will not have this done twice. Each point below gets its own
heading in the study, in this order, with one of three answers: what was
seen (with numbers), "not on this site" (you looked), or "could not be
seen" (why, and what was used instead). An empty point is not a study.

1. **Page list.** Every page the menu, footer and links lead to; each
   KIND of page is visited (home, list, item, about, contact or buying,
   legal, not-found) and each named with what it is for. "Three pages"
   is not enough when the site has more kinds.
2. **Arrival.** The loader second by second, any gate or start button,
   the first picture, the first words, the seconds until one can act.
3. **Shot list.** Chapter by chapter, top to bottom and back up: what
   the camera does, share of the scroll, seconds, ease, what holds still.
4. **Models and scenes.** What, how detailed, how lit, what moves alone.
5. **Materials, light, effects.** Metal, glass, water, fog, grain, blur,
   glow, depth, particles, distortion: where and how strong.
6. **Colour and theme.** Values read off the frames, per chapter; how
   one theme turns into the next; light and dark if both exist.
7. **Type.** Families or their class, sizes against the screen, weight,
   case, spacing, line length, how letters enter and leave.
8. **Layout.** Grid, margins, empty space, layers, what overlaps what.
9. **Menu and moving about.** Closed, opening, open, each item's hover,
   inside pages, header while scrolling, footer, back, language switch.
10. **Page changes.** What carries over, what covers, seconds and ease.
11. **Buttons, links, cursor.** Each kind: at rest, hover, pressed,
    done; the cursor's shapes; every small reaction.
12. **Play.** All that can be dragged, turned, chosen, driven or held,
    and what the site gives back.
13. **Pictures and film.** Subject, light, crop, treatment, how shown.
14. **Sound.** Default, switch, music, effects, what triggers each.
15. **Words.** Voice, headline length, amount per screen, order of the
    argument, in your own words.
16. **How it sells.** Offer, proof, price, contact: where, how many
    steps away, what the form or buying step asks (send nothing).
17. **Phone.** The same walk again: what stays, goes, or is replaced;
    touch, menu, sizes, frame rate. A tablet look at the main page.
18. **Speed.** Seconds to first picture and to ready, frames a second at
    rest and in the heaviest chapter, on which card.
19. **The owner's words.** Each thing in `ownerSees`: found where, or
    not found after looking where.
20. **Why it feels expensive.** The five choices that carry it, and what
    a cheaper version would get wrong.
21. **For our agents.** Principles to use, with the case each fits; what
    a small client's site would do instead; never a scene to copy.

Numbers are measured on the recording or the frames, not guessed. Times
come from the recording's clock, colours from its pixels.

## How deep

The test: a director, a 3D artist and a developer who have never seen the
site could each make work of the same class from the study alone. The
first studies told WHAT is there; they must also tell HOW it behaves.

- **Shot list**: one block for each chapter: first frame and last frame;
  what the camera does (moves in, turns, drops, follows) and from which
  side; seconds at a reader's scroll; whether it eases, lags or snaps and
  how long it settles after the hand stops; what moves by itself; when
  the words come and go against the picture; the kept frames' names.
  "A ship flies past" is a caption, not a shot.
- **Seconds** are counted on the recording's frames for the loader, every
  page change, the menu opening and closing, a hover, a reveal of words.
  "Fast", "smooth" and "soft" stand only beside a number.
- **Light and material**: where the light comes from, warm or cold, hard
  or soft, how bright the rim, how rough or clear the surface, what is
  sharp and what is blurred.
- **Buttons and small reactions**: a short table: at rest, hover,
  pressed, open or done; what changes, how much, in how long.
- **Page kinds**: each is visited. "Not seen: the other pages" sends the
  study back. The same for the tablet look and the not-found page.
- **For our agents** also holds the recipe: how a scene of this class is
  made (models, picture or film sources, particles, shader effects,
  scroll control, sound), what the client must supply, and which part our
  own makers cannot do yet. The last goes in your report, not the file.
- Estimates are marked as such and are the exception.

## Kept for good

- The recordings (desktop and phone, whole visit) and full-size frames
  of every chapter, page kind and button state are kept in our private
  store, with a list of what each file shows. A study names its files.
- Nothing of a visited site is pushed to the repository.
- A lane is not finished, and its session is not closed, before its
  files are in the store and have been opened again from there.

## Where first studies went wrong

- Hover, press and close are looked at thirty pictures a second, close
  up (`tools/visit-shots.mjs --rate 30 --crop`): a single still shows
  "nothing changes" where a glow spreads for a third of a second.
- Every item of a carousel, menu or row of links is opened or named.
- Type size is measured on the letters, not guessed from line spacing.
- The first screen is filmed for 20 seconds with nobody touching it: its
  idle loop is described and timed.
- "Does it by itself", "never goes back", "dropped on the phone": said
  only when the recording shows it, tried twice and in both directions.
- After `keep`, open each stored file: it is what its name says, and no
  two files have the same sum.

## How many pictures

- Each site has one MAIN WALK on the desktop (first screen to last, menu
  included, under 4 minutes) and one phone walk (under 2). Every sheet
  of these is opened, at ten pictures a second.
- Every hover, click, page change and timed line of the study: that
  moment again at thirty a second, close up.
- All other recordings: one picture a second, to find what the study
  does not mention; what is found is opened at ten or thirty.
- Sheets are opened at full size: shrunk sheets hide thin lines.
- At most eight pictures in one go, and what they show is written down
  before the next eight. With more, some never arrive ("media removed")
  though they count as opened. `node tools/sheets-seen.mjs <folder>`
  says how many were seen and which to open again: its number is the one
  the study states.

## Second look

Someone who did not write the study looks again as "How many pictures"
says, with the study beside it, and lists what is missing or wrong. The
site is visited again for whatever the recordings do not show. Only then
is `studied` set in `org/sector-bar.json`, with the study's path beside
it (`"study": "skills/taste/library/websites/<name>.md"`).

`node tools/site-study-pass.mjs <study.md>` says what is still open, and
a test refuses a mark while it finds anything: "not tried", "not
measured", "not rechecked", "not verified", "could not be ...", a tablet
known from stills, a missing point, or sheet counts that differ. The
counts stand in the second look as "desktop 147 of 147 sheets, phone 27
of 27 sheets". Such a line is closed by trying the thing on a visit, not
by wording it away. What nobody may see (a page behind a sign-in, a shop
on another address) is listed after "Unseen:", with the reason. Type,
sizes, download weight and libraries are read from the page itself; the
kind of sound is told from its levels and spectrogram beside the film.

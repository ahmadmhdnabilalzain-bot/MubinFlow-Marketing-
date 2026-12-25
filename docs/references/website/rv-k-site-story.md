# Playbook: project story pages, a reel and index views

Use when a client's own site must show their work: a design studio, a
joinery workshop, a restaurant group, a clinic network or a contractor
who has finished projects to point at. This playbook is about what the
pages say and show. How the pages move into one another is in the
case-study playbook (page transitions); what the best showcase sites
do is in the showcase study. Read both only when the brief asks for
motion or a bar comparison.

Trigger: a brief that says portfolio, projects, "our work", case
studies, a showreel or a gallery.
Inputs: the project list with dates and place, the client's own media
for each project, the approved wording, the build choice, and the
languages the client chose (Arabic is Modern Standard unless they ask
for a dialect). Where this file says "both languages", "Arabic" or
"English and Arabic", read: each language the client chose.
Output: one story page per project, three index views, one reel (when
the client has footage), a `qa-report`.

Verified: 2026-12-20. Rules of thumb here are our judgement and carry
`[judgment]`; no platform limit or law is stated, so none needs a
source.

## 1. One story page per project

Every project the client wants shown gets its own page and its own URL
(a clean slug in English, a matching one in Arabic). A modal or a
gallery slide cannot be shared, indexed or opened in a new tab. Done
when each project is a real link that opens with script off.

The page tells the project in six beats, in this order:

1. **Name and one line.** What it is and for whom, in the client's
   customer's own words where approved: "A family majlis refit in
   Al Ain", "A twelve-seat tasting room in Dubai Design District".
2. **Starting point.** The situation the client was handed, in two or
   three sentences. No blame.
3. **What was made.** The work, in plain steps, with the feature list
   of section 4.
4. **Result.** What changed, told as in section 3.
5. **The people.** Roles of the team, with a name only when the
   person agreed.
6. **Next.** The next project and a way to ask for something similar.

Done when a visitor who reads only the first screen and the last screen
still learns what the project was and what to do next. [judgment]

## 2. What the first screen shows

The real work: a photograph or frame from the finished project, not a
stock image and a slogan. Behind it sit the project name, the place
(the emirate or district), the year and the discipline, as plain
text. Put the project name in a heading and the place in the page
description so search engines and a person pasting the link both see
them. Done when the first screen names the project, the place and
the year without a click.

## 3. A case told with no client figure

Two rules meet here and both push the same way.

- Our own repository is public, so a sample, a test fixture or a
  worked example in it never holds a real client's name, spend, sales
  or percentage. Samples use an invented studio and a sample label.
- On a client's own site, a number belongs to the client's customer
  or to the client's books. It goes on the page only when the client
  approved that exact figure in writing and it can be checked. A
  round, unsourced "up 300%" is the usual fault; leave it out.

What to say instead, strongest first:

- **A before and after the visitor can see**: two photographs of the
  same corner, a floor plan then and now, a menu board before and
  after. Evidence in the picture needs no number.
- **A change in how the work is done**: "orders now come through one
  form instead of three messaging threads".
- **A dated milestone**: opened in March, handed over before Ramadan,
  re-fitted in four weeks. Dates need no figure of money.
- **The client's own sentence**, only if they gave it and agreed to
  it, with their role and no more. No made-up quotation, ever.
- **What it let them stop doing.** Often the truest result.

Done when no digit on the page is a client's money, sales, audience
size or percentage unless the approval is on file, and the story still
reads as complete. [judgment]

## 4. Media for each feature

A feature is one thing the project did that a visitor would ask about:
the bespoke cabinetry, the booking flow, the arched courtyard, the
tasting menu. Give each feature its own piece of media, not one gallery
for the whole project.

For each feature:

- one still that shows it at the size a visitor would look closely,
- one short clip (a few seconds, silent, looping) only when movement
  is the point, such as a door opening or a pour,
- a caption of one or two lines, in both languages,
- alt text that says what is in the picture, not the filename,
- a reserved box with width and height so the page does not jump.

Rules:

- Real work only. A render is labelled "render" and sits beside, not
  instead of, a photograph of the finished thing.
- A clip never carries sound by itself; it starts muted. Sound is for
  the reel (section 6) and only when the visitor presses play.
- Prefer a poster frame that is the clip's best frame, so a visitor
  who never presses play still sees the point.
- People in a picture agreed to be there. Follow the people-consent
  rules in the compliance pack before any face goes up.

Done when every feature named in beat 3 has a still, a caption and
alt text in each language the site speaks. [judgment]

## 5. Three-view index pages

The index of work shows the same items three ways, because visitors
arrive with different questions:

| View | Shows | For the visitor who |
| --- | --- | --- |
| Grid | one large image per project, name beneath | wants to see |
| List | a text row: name, place, year, discipline | wants to find |
| By place | projects grouped by emirate, then district | wants "near me" |

Build rules:

- One set of items, one order rule, three presentations. A project
  never exists in one view and not another.
- The view is a plain link or a query parameter, not script state
  alone, so a visitor can share "the list view". The default is the
  grid. Remember the choice for the visit only.
- Filters (discipline, year) apply to all three views and show a
  count of what is left, so an empty result is visible.
- The list is a real table or a list with headings, so a screen
  reader hears the columns.
- In Arabic the grid fills right to left and the list columns mirror;
  the year uses the numerals the client's Arabic site already uses
  and does not switch in the middle of a row.
- On a phone the grid is one or two columns and the list drops the
  discipline column first, then the year.

Done when all three views show the same count with no filter, and the
list view works with script off. [judgment]

## 6. A reel of the client's own work

A reel is a short film cut from the client's real footage of finished
projects. It is not a claim about quality and not a demo of a tool.

- **Length and shape.** Thirty to ninety seconds; open on the best
  frame; a project title appears for each cut as text. [judgment]
- **Source.** Only footage the client holds the rights to, shot at the
  real project. If the client has none, there is no reel; a reel of
  stock clips is worse than none.
- **Sound.** Off until the visitor presses play. Music carries a
  licence the client holds for web use; keep the licence note with the
  project file. Never an autoplay with sound.
- **Words.** Captions in English and Arabic, burned in or as a text
  track the player offers; a written transcript on the page for those
  who cannot or will not watch.
- **Poster and fallback.** A poster frame, a visible play button and
  a plain link to the file; with reduced motion or a saver-data
  setting the page shows the poster, not a moving background.
- **Weight.** The page must work before the reel arrives: load it on
  press or on approach, never in the first request. Say the file
  size in the report.
- **Where it sits.** On the home page below the first screen, and
  again at the head of the index; each cut links to its story page.

Done when the page passes with the reel blocked, and the transcript
carries the same project list the reel does. [judgment]

## 7. Examples (invented, UAE)

These are samples for teaching; no client, no figure.

- **A joinery workshop in Sharjah.** Story page per commission:
  majlis seating, a built-in library, a shopfit. Features: the joint,
  the finish, the fitting day. The result is told as "installed two
  days before the family's Eid gathering". No cost, no count.
- **A restaurant group in Dubai.** One page per opening. By-place
  view groups branches by district. The reel is the kitchen at
  service, silent by default, with a transcript naming each branch.
- **An interiors studio in Abu Dhabi.** Before and after photographs
  of the same wall; a floor plan then and now; a written line from the
  homeowner only after their written agreement.

## 8. Reconciling with the showcase study

The showcase study records that the best sites show the real thing
first and keep proof dated and specific. This playbook keeps both:
the first screen is the real work (section 2) and the proof is dated
(section 3). It does not copy the study's use of counts as proof: the
study describes other firms' public pages, while a client's own
numbers need written approval and none belong in our public files.
Where the study notes a pop-up over the hero, we use no pop-up on a
story page.

## Fits and does not fit

Fits a client with at least five finished projects and media they own.
Does not fit a client with one project or no rights to the footage: use
one featured case on the home page and say why.

## Quality gate

- Each project is a real URL, in each language, with script off.
- The six beats are present; the first and last screen carry the
  message.
- No client figure unless the approval is on file; the sample files in
  our repository hold none.
- Every feature has a still, a caption and alt text in each language.
- The three index views list the same projects and share one filter.
- The reel, if any, starts muted, has captions and a transcript, and
  the page works without it.
- Arabic pages mirror the layout and keep their own slugs.

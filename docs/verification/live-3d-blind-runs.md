# Live-3D planning step: blind runs, 24 December 2026

Scratch copies only, Claude only, no picture, no API key. Nothing told the
agents what was hoped for. The 4ts hold was honoured: each plan is the
planner's own draft, before the second agent's review.

## mubinflow.ae at the pick of card-b-1, first wording of the step

Status: review-held

### Opened, and why

- study:oryzo (18650 characters): The closest model for the idea. One object
  stays near centre, turns with scroll and changes through the chapters while
  the words sit beside it. The planner needs its pose changes, ground fades
  and phone framing for the three-leaf folio. Its loader and code-drawn ring
  are not to be taken.
- study:terminal-industries (12790 characters): A software company that runs a
  scroll-scrubbed scene rendered ahead, then a plain sales page with proof and
  next step. This matches the concept's 3D made in advance, and shows the
  scene recomposed for a phone.
- study:rasa-mantle (2940 characters): A product story page for business
  software. It is the nearest in kind for showing real screens as part of a
  working day, not as floating cards.
- study:dior-rouge-dior (10389 characters): A scrolling product launch built
  for desktop and phone, as a reference for presenting one object calmly and
  with a premium feel.
- tech:open-motion-scroll#One element across waypoints
  (github.com/codrops/OneElementScroll) (828 characters): The folio is one
  object that travels from step to step and settles into each product's place
  under native scroll.
- tech:open-motion-grid#Image grows to content on scroll
  (github.com/codrops/ImageToContent) (662 characters): This is the move where
  the chosen leaf comes forward, fills the view and becomes the top of that
  product's chapter.
- tech:open-motion-scroll#Context-aware logo
  (github.com/codrops/ContextAwareLogoAnimationScroll) (819 characters): The
  shared wordmark has to stay still and readable while the chapter beneath it
  changes.
- tech:open-motion-platform#Word-by-word reveal safe for Arabic
  (github.com/REALAVAT/ember-saffron) (802 characters): Product names and
  headings can settle after the dash in both languages without breaking Arabic
  joins.
- tech:open-motion-platform#Arabic font weight and size pairing
  (github.com/REALAVAT/ember-saffron) (854 characters): The concept asks for a
  wide grotesque with a matched Arabic face of equal weight. Only the pairing
  method is taken; the fonts are chosen for this client.
- guide:tools (5524 characters): The planner has to choose the lightest way to
  turn and swipe a folio rendered in advance, with a still for reduced motion.

### Ideas

- turn-the-leaves: The visitor scrolls or swipes once. That one movement turns
  a heavy dark metal folio, leaf by leaf, and it can be stopped or reversed at
  any point.
  Answers: The MubinFlow wordmark stays still. A yellow dash draws out of it,
  the product name settles after the dash, and that product's leaf swings
  forward until it fills the view: the broker home screen for Insurance
  Brokers, the content calendar for Marketing. On the Projects leaf, an
  embossed site plan rises floor by floor into a tower under construction. The
  matching action arrives with each leaf.
  From: study:oryzo, study:terminal-industries, study:dior-rouge-dior,
  tech:open-motion-scroll#One element across waypoints
  (github.com/codrops/OneElementScroll), tech:open-motion-scroll#Context-aware
  logo (github.com/codrops/ContextAwareLogoAnimationScroll)
  Why: Oryzo carries one object through every chapter and holds any pose.
  Terminal runs its scene forwards and backwards by scroll. Dior makes the
  opening of the product the first event. Together they let the visitor's own
  hand prove the promise: one name, and a complete system for each trade.
- pull-the-dash: The visitor takes hold of the yellow dash beside the wordmark
  and pulls it sideways, like drawing a bolt.
  Answers: The folio starts shut. The length of the pull opens it, and the
  dash clicks into one of three lengths, each ending at a product name.
  Letting go early lets the folio close softly.
  From: study:dior-rouge-dior, study:oryzo, tech:open-motion-scroll#Context-
  aware logo (github.com/codrops/ContextAwareLogoAnimationScroll)
  Why: It puts the brand's own mark in the visitor's hand, as Dior's cap and
  Oryzo's flip do with their products. Its weakness is that the three trades
  stay hidden until someone finds the handle, so recognition in three seconds
  is lost.
- light-the-record: The visitor moves a lamp over a closed, almost dark folio
  with the pointer or a finger, and holds it where something shows.
  Answers: Where the light rests, engraved metal turns into the working
  product: a policy record, a planned month, a floor plan. Each lit part
  carries a short label, and holding the light there opens that product.
  From: study:terminal-industries, study:rasa-mantle
  Why: Terminal turns the real yard into data in front of the visitor, and
  Rasa labels the parts of its model so the picture explains the product. It
  is beautiful and slow: an owner has to search for their own trade, and a
  finger covers what it lights on a phone.

Picked turn-the-leaves: It is the only one of the three in which the first
ordinary movement, a scroll or a swipe, delivers the whole feeling: the name
holds still and the visitor's own trade comes forward, already complete. All
three trades are readable before anyone touches anything. It keeps the
approved concept as signed, and it gives Projects a moment as strong as the
other two leaves. Scroll position is the single state, so stopping, reversing,
pressing a name and coming back all land on a true pose, and native scroll is
never taken over.

Tool: three.js. The page is static HTML with one 3D object, so plain three.js
on one canvas is enough. The ready part clip-scrub runs the folio's Blender
clip by scroll. One added module in the same scene handles the light, the leaf
choice and the dash. A frame sequence was weighed, but it could not let the
light follow the hand or a leaf lean towards the pointer. All text, names and
actions stay in HTML over the canvas.

### Plan

- rest: Ground #10151C. The paper wordmark sits at the top, with a short
  yellow dash beside it. The headline, the lead, Start Marketing and Book a
  demo are HTML and usable at once. The folio stands open on three leaves in
  one soft key light from the upper side, and each leaf has its product name
  beneath it as a real button. Nothing loops. When idle, the scene stops
  drawing.
- pointer: The key light leans slowly towards the pointer, so a soft highlight
  travels along the brushed metal. The leaf under the pointer tips forward
  about 3 degrees, its name brightens and the dash reaches towards it. The
  response starts within 50 ms and settles without overshoot. The system
  cursor is kept.
- press: Pressing a leaf or its name moves the page to that leaf's place in
  the scroll, so the leaf comes forward by the same movement as scrolling, in
  under 0.9 s. The visitor can interrupt it. Once forward, the leaf shows its
  own action: Book a demo opens Contact with Insurance Brokers chosen, Start
  opens the Marketing app, and Book a walkthrough opens Contact with Projects
  chosen. A quiet text link leads to the product page.
- scroll: A sticky stage about 320vh tall reads native scroll, with no
  snapping. Stop 1: the dash draws out, 'Insurance Brokers' settles whole, and
  the leaf fills most of the view. Stop 2: that leaf folds behind and
  Marketing comes forward. Stop 3: Projects comes forward and its embossed
  plan rises into the tower. At the end the folio stands open again and hands
  over to the product sections. Every pose holds when the hand stops, and
  scrolling up reverses it all. When a leaf is fully forward, the same screen
  is laid over it as a sharp HTML picture so its interface text stays crisp.
- enter: The still poster of the open folio and all the words paint first.
  When the scene is ready it replaces the poster in the same pose. The leaves
  then settle by a few degrees, the light crosses the metal once and the short
  dash draws, about 1.2 s in all. There is no loader or counter. Scrolling or
  pressing during it takes over at once.
- back: Coming back from Contact, the app or a product page restores the
  scroll position. That is the only state, so the visitor returns to the same
  leaf, forward, with the dash and name in place. The page never adds history
  steps for leaf turns, so one press of back always leaves or returns as
  expected.
- phone: Composed for an upright screen: headline above, one leaf almost the
  full width, the other two seen as edges behind it, and the wordmark, dash
  and name on two lines if needed. Vertical scroll turns the leaves. A
  sideways swipe on the folio goes to the next or previous leaf, while
  vertical movement always stays with the page. The three names sit below as
  targets at least 44 px high. The light follows the turn, not the finger. On
  the Arabic page the wordmark sits at the right, the dash draws to the left,
  the Arabic product name follows it, and the leaves run from right to left;
  screens and the tower are never flipped.
- keyboard: Tab reaches the three product names in reading order, each with a
  visible focus ring. Enter or Space brings that leaf forward. The left and
  right arrows move between names and follow the page direction. Escape
  returns to the open folio. Tab then reaches the action of the leaf that is
  forward. The canvas is hidden from screen readers and the same content is in
  HTML.
- reducedMotion: The open folio is a still picture with all three names and
  actions. The stage loses its extra scroll height. Pressing a name swaps at
  once to a still of that leaf, with no turn, moving light or drawn dash.
- lighter: Middle tier: pixel ratio capped at 1.5, smaller textures and a
  baked shadow only. If frames in the first second run over 33 ms, the scene
  steps down. With no WebGL, with data saving on, or inside a social app's
  browser, the page uses four stills rendered from the same model (open, and
  one for each leaf), changed by the same names and scroll stops, with every
  word and action working. The canvas stops when off screen or when the tab is
  hidden.
- fps: {'desktop': 60, 'phone': 30}
- weightKb: 1200

### Needs a module no ready part does

- Folio control inside the clip-scrub scene: pointer light, leaf lean,
  pressing a leaf, sideways swipe and moving to a leaf's scroll stop (clip-
  scrub plays a clip by scroll or click only. This must join its canvas and
  never open a second one. If the part cannot share its scene, the module
  plays the clip itself and keeps the same mount name.)
- The dash line: official wordmark held still, a yellow dash drawn as
  lettering, and the product name settling as whole words, tied to the same
  scroll value and mirrored for Arabic (No ready part joins a fixed wordmark
  to a changing name by scroll. Arabic must arrive by word, never by letter.)
- Product names as real buttons with arrow keys, Escape, focus ring, and the
  matching action for each leaf (The canvas cannot be reached by keyboard or
  screen reader, and each product has a different next step.)
- Sharp screen overlay: an HTML picture aligned to the forward leaf, faded in
  at its stop and out as it turns (Interface text in a turning texture goes
  soft. No ready part aligns a page picture to a model surface.)
- Poster hand-over, first-second frame check, step-down to the four stills,
  pause when hidden, and scroll position restored on back (The fallback and
  return behaviour covers the whole opening, not only the model, so it has to
  sit above the ready part.)

Calls and cost (USD): intent 1.39, select 1.0, select-repair 1.01, plan 2.23

## mubinflow.ae, step mended: the card's motion line is not the opening

Status: review-held

### Opened, and why

- study:oryzo (18650 characters): One object stays near centre, turns and
  holds any pose with the scroll, and the words sit beside it. That is the
  closest model for the folio's leaves. Its phone view also shows the fault to
  avoid: body text drawn over a pale object.
- study:terminal-industries (12790 characters): It scrubs rendered-ahead film
  by scroll, recomposes it for portrait, then turns to a plain fast page with
  proof and a demo request. That matches a folio rendered in advance followed
  by the three systems' detail and actions.
- study:lightship (21297 characters): One product opens from the brand's own
  mark, and the same choices become swipe cards on a phone. It informs the
  dash opening into a leaf and the phone's swipe through the three leaves.
- study:rasa-mantle (2940 characters): It is the nearest entry that is a
  business software product story. Read it for how real screens are explained
  after the hero without rows of cards. This matters because no Marketing
  screenshot is on file in the brief, although the picked concept shows a
  'real marketing dashboard'. The planner must settle that before rendering
  the leaf.
- tech:open-motion-libraries#Scroll that picks the native timeline (1028
  characters): It ties leaf turning to native scroll with no capture, and one
  progress value can drive the frames, the dash and the product name.
- tech:open-motion-scroll#One element across waypoints (828 characters): The
  chosen leaf has to travel forward and fit each step's frame while the shared
  wordmark stays still.
- tech:open-motion-more#Mirrored hero and arrows (927 characters): Arabic
  needs the opening composed right to left: turn direction, dash draw and
  motion hints flip. Screens, lettering and the logo are never flipped.
- tech:open-motion-platform#Word-by-word reveal safe for Arabic (802
  characters): The headline and the product names after the dash can arrive
  without breaking Arabic joins.
- guide:tools (5524 characters): The folio is made in advance, so the planner
  should pick the lightest way to scrub and hold it (frames or video against
  live WebGL) before naming any library.

### Ideas

- pull-the-dash: The visitor takes hold of the yellow dash after the MubinFlow
  wordmark and pulls it out. It has three resting places, one for each system.
  Answers: The dash is the handle of the folio. As it lengthens, the metal
  leaves swing on their hinges by exactly the distance pulled, and stop when
  the hand stops. At each resting place one leaf stands square to the visitor
  and its name settles after the dash: Insurance Brokers, Marketing or
  Projects. The wordmark never moves. Pushing the dash back folds the leaves
  back.
  From: study:oryzo, study:lightship, study:terminal-industries
  Why: The brand's own mark becomes the control, so the hand learns the naming
  rule: one name, a dash, then your trade. From Oryzo: one object that holds
  any pose when the hand stops. From Lightship: named states with the camera
  still, so only the product moves. From Terminal: a move that runs backwards
  as cleanly as forwards.
- carry-the-lamp: The visitor carries the only lamp in a dark room, moving it
  across three closed metal leaves by pointer or finger, and holds it still on
  one to choose it.
  Answers: Low light rakes over the brushed metal and brings up what is cut
  into it: a trade name, then the edge of a screen or the relief of a site
  plan. Holding still for a moment warms that leaf until its screen lights
  fully and the other two fall dark.
  From: study:oryzo, study:rasa-mantle
  Why: From Oryzo: light along an object that answers the pointer, and
  material detail that survives a close look. From Rasa: the accent marks only
  the part being spoken about. It is quiet and rich, but the three trades
  start hidden, so an owner may not find theirs in three seconds.
- touch-the-working-day: The visitor presses one real thing on a leaf: a
  renewal on the broker screen, a planned post on the marketing screen, or a
  floor on the site plan.
  Answers: The camera drops to that spot and the pressed item lifts off the
  metal as its own small plate, with one line saying what the system does with
  it. A second press sets it back, and the camera returns to all three leaves.
  From: study:lightship, study:rasa-mantle, study:terminal-industries
  Why: From Lightship: points on one object that all open in the same way.
  From Rasa: labels that sit on the parts, so the object explains the product.
  From Terminal: a real thing turning into its record. It proves depth well,
  but it explains features before the family is understood, so it suits the
  product pages better.

Picked pull-the-dash: It is the only idea where the act itself says what
MubinFlow is: the name stays, the dash moves, and the visitor's own trade
arrives complete. It could not belong to another company, because the handle
is the brand's own dash. All three trades are readable before anyone touches
it, it works with a mouse, a finger or the arrow keys, and it runs from right
to left in Arabic as naturally as from left to right. It goes beyond the
card's sketch: scroll still turns the leaves, but the visitor can now do it by
hand.

Tool: three.js. The page is static HTML with one hero object, so plain
three.js is enough and React would only add weight. The leaves must follow the
hand at any angle and take a moving light, which a fixed frame sequence cannot
do. No ready block joins a pull, a hinge and a name, so this is one custom
module. It reads native scroll, and its small spring is written in the module,
so no second motion library is loaded.

### Plan

- rest: Ground #10151C. The paper wordmark sits above with a short yellow dash
  after it and the small words 'Pull to open'. The dark machined folio stands
  in the centre with its three leaves fanned open: the real broker home
  screen, the real marketing screen and the embossed site plan. The three
  trade names are readable in a row beneath. Headline, lead, Start Marketing
  and Book a demo are HTML text and work from the first paint. The first paint
  is a rendered still of this exact pose. When the scene is ready it takes
  over in the same pose, the dash draws out, the key light crosses the metal
  once and the leaves ease open by their last six degrees, about 1.4 seconds
  in all. Nothing waits for it and any input ends it. After that nothing moves
  until the visitor does.
- pointer: The key light follows the pointer along the brushed grain and the
  folio leans towards it by at most three degrees. A leaf under the pointer
  eases forward by five degrees and its trade name brightens to #F4F6F8. Over
  the dash the cursor becomes a grab hand and the dash thickens slightly. Each
  answer starts within 50 ms.
- press: Press and pull the dash: the leaves turn by the distance pulled and
  hold wherever the hand stops. On release they settle to the nearest resting
  place on a spring (stiffness 300, damping 28, mass 0.8). Pressing a trade
  name or a leaf goes straight to its place. As a leaf comes square its name
  settles after the dash as one whole word group, and the main button takes
  that system's own action: Book a demo, Start or Book a walkthrough. The
  button keeps a fixed width so nothing shifts. On the Projects leaf the
  embossed plan rises a few millimetres into low building relief, from drawing
  towards handover.
- scroll: The stage is sticky for about three screens of native scroll. Scroll
  position is the single value behind everything: scrolling turns the leaves
  through the same three places and backwards on the way up. Pulling the dash
  moves the page to the matching position, so hand and scroll never disagree.
  The wordmark stays still throughout. After Projects the leaves return to the
  open fan and the page continues. Nothing is snapped or captured.
- enter: Pressing the leaf that stands forward, or the text link under it,
  brings the camera in until that leaf fills the view in about 0.7 seconds,
  then opens that system's own page at its real address. The leaf's picture
  carries across as a view transition where the browser supports it; elsewhere
  it is a plain link. At rest the text link goes to the Products page.
- back: The browser's Back returns to the home address with the same leaf
  forward, the dash at the same length and the scroll position restored from
  history state. No opening plays again.
- phone: Composed for upright screens. The wordmark and dash sit at the top,
  and one leaf fills about 88 per cent of the width with the edges of the
  other two behind it. A sideways swipe on the folio or a pull on the dash
  turns the leaves, while vertical swipes always scroll the page. The dash has
  a touch area at least 44 px high. The three names sit under the folio and
  the main button stays in the first screen. No text crosses the leaves. There
  is no tilt or hover; the light moves with the swipe.
- keyboard: The dash is a real range control labelled 'Choose a system', with
  the current system read out by name. Arrow keys step between places, and
  Home and End go to the first and last. The names are buttons and the way in
  is a link, all in reading order with a 3 px focus ring. In Arabic the arrow
  keys follow the right-to-left direction. The canvas is hidden from screen
  readers because the same content is in the HTML.
- reducedMotion: The open folio is a still picture: no arrival, no lean, no
  moving light and no sticky stretch. The dash, names and keys still work, and
  each choice changes the still and the name at once.
- lighter: Without WebGL, with data saving on, inside social apps' own
  browsers, or when frames run over 33 ms, the scene is replaced by four
  stills rendered from the same model: open fan, and each leaf forward. The
  dash and swipe change between them with a 150 ms fade, so the visitor keeps
  the same act. In between, a middle tier caps pixel ratio at 1.5 and drops
  the lean. The scene draws only on change and stops off screen or in a hidden
  tab.
- fps: {'desktop': 60, 'phone': 30}
- weightKb: 900

### Needs a module no ready part does

- Dash-and-hinge scene module: loads the folio after first paint and ties the
  range control, sideways swipe, trade names and native scroll to one value
  that turns the named leaves (The ready blocks scrub a clip or slide parts
  apart by scroll; none lets a visitor pull a control that turns hinges and
  stays in step with scroll.)
- Name-after-the-dash module: changes the product name by whole word groups
  beside a fixed wordmark, and changes the main button's action with it (The
  ready text blocks cycle phrases by time; this must follow the leaf in hand.
  Arabic must never be split into letters.)
- Enter-and-return module: camera move into the forward leaf, view transition
  to the product page, and the leaf and scroll position restored on Back (No
  ready block joins a scene to a real page address and back.)
- Right-to-left composition: leaf order, hinge side, dash direction and swipe
  direction mirrored, with the screens and wordmark themselves never flipped
  (Mirroring the whole canvas would reverse the text on the screens, so the
  scene needs its own right-to-left layout. The key light is live and only
  occlusion is baked, so the light stays correct.)
- Tier and stills switch: picks scene, middle tier or stills, and drives the
  four stills from the same dash and swipe (The act must survive without
  WebGL, and a plain poster fallback would lose it.)
- Filed product screens as leaf pictures: the real broker home screen from the
  order, and a real MubinFlow - Marketing screen in English and Arabic (The
  broker screens are filed, but the signed intake says no Marketing screenshot
  was supplied. A real screen must be on file before the build; an interface
  is never generated or drawn by code. Pictures are WebP at 1024 px, with a
  sharper one loaded only for the forward leaf on desktop.)

Calls and cost (USD): intent 0, select 1.01, plan 2.23

## Invented: Ghaf & Glass, an eyewear atelier in Al Ain (first wording)

Status: review-held

### Opened, and why

- study:oryzo (18650 characters): One made object holds the centre through the
  whole story, under one warm light, with material that survives a close look
  and a pose that follows scroll. It is the closest model for one acetate
  frame on sand. Take the principle, not the desk, the jokes or the opening
  that makes the visitor wait.
- study:forge-automotive (20333 characters): An atelier told as a scroll story
  with past builds. It shows how to present made work as craft rather than
  stock, and how to move from the story to an enquiry.
- study:chartogne-taillet (16089 characters): A small grower with its own
  place and one drawing hand across the site. It is a near read for making two
  rooms in Al Ain feel like a real maker's place rather than a fashion label.
  Its labels printed over text on phones are a fault to avoid.
- tech:open-3d-drei#Scroll-bound 3D scene (823 characters): It ties page
  scroll to the parts becoming one frame, with the headline and WhatsApp
  action as real HTML over the canvas. The planner should weigh it against a
  frame sequence pre-rendered from the same model, which may be lighter on
  phones.
- tech:open-3d-drei-2#Lightformers and env studio (666 characters): Acetate
  and titanium only read as made things if their reflections are designed.
  Light cards can stand in for a workshop window and bench lamp, and the same
  set-up can light the renders.
- tech:open-3d-drei#Transmission glass (938 characters): 'Colour deep in the
  acetate' needs light passing through a thick, translucent material, and the
  lenses need it too. Read it for that depth, keep it well short of a glossy
  showpiece, and judge its cost on phones.
- tech:open-3d-drei#Contact shadows (680 characters): A cheap soft shadow
  keeps the frame resting on the sand instead of floating.
- tech:open-motion-scroll#One element across waypoints
  (github.com/codrops/OneElementScroll) (828 characters): The same frame can
  travel from measuring to cutting to lens fitting, fitting each step's place.
  That keeps one thread through the page without rows of cards.
- tech:open-motion-platform#Word-by-word reveal safe for Arabic
  (github.com/REALAVAT/ember-saffron) (802 characters): The site is in English
  and Arabic. Headlines can arrive with the scene without breaking Arabic
  joins.
- part:explode-product (1077 characters): A frame's front, hinges, temples and
  lenses are natural named parts. Open it to check the travel can run from
  apart to assembled, as the concept asks. It needs a true model of one of the
  atelier's frames, never a code-drawn one.
- part:clip-scrub (862 characters): The fallback if assembly needs its own
  authored path, such as hinges seating and lenses dropping in: a glTF clip
  made in Blender and scrubbed by scroll.
- guide:tools (5524 characters): The depth route (live 3D or a sequence made
  in advance) has to be picked and recorded. The guide helps choose the
  lightest tool that still carries the assembly on a phone.

### Ideas

- line-up: The visitor looks at one finished-looking acetate frame, then
  moves: pointer, sideways finger or first scroll. That small change of
  viewpoint shows the frame was never whole. Front, lenses, hinges and arms
  hang at different depths and only lined up from one place. Scrolling on
  brings them home.
  Answers: The view shifts by up to 6 degrees and gaps open between the parts,
  each with its own shadow on the sand. Let go and they ease back into line.
  Scroll carries every part along its own line of sight to its true place,
  until the separate shadows become one and a real frame rests on the surface.
  From: study:oryzo, tech:open-3d-drei#Scroll-bound 3D scene,
  tech:open-3d-drei#Contact shadows, tech:open-3d-drei-2#Lightformers and env
  studio, part:explode-product
  Why: It keeps the approved first screen (a single frame) and the approved
  motion (scroll brings it together), which otherwise contradict each other.
  It also acts out the message: a frame that looks right from one angle is not
  yet made for you. From Oryzo: one object held through every change, with a
  pose that follows the hand and holds when it stops. From drei: native scroll
  as the source, a shadow under each part, light cards for reflections. From
  explode-product: named parts, here run towards the whole. The one-viewpoint
  alignment is our own.
- settle-the-fit: The visitor drags the bridge and arms of a frame resting on
  a plain carved stone form, trying to make it sit level.
  Answers: Too wide and the frame slides down; too narrow and it rides up and
  the arms splay. At the right width it drops level and stays.
  From: study:forge-automotive, tech:open-3d-drei#Contact shadows, part:clip-
  scrub
  Why: It is the visitor's own complaint made physical. From Forge: workshop
  detail before the sale. From clip-scrub: slide and settle as short baked
  clips. Not picked as the opening because it sets a task before the promise
  is understood, and it could look like an online measuring tool, when the
  measuring happens in the shop. Its best part survives in the picked idea as
  the bridge, width and arms controls.
- hold-to-the-window: The visitor presses and holds to lift the frame off the
  bench towards the workshop window, and moves it through the light.
  Answers: Nearly black acetate wakes into deep green, layers show inside the
  material, and a highlight runs along the hand-finished edge. Released, it
  returns to the sand and goes dark.
  From: tech:open-3d-drei#Transmission glass, tech:open-3d-drei-2#Lightformers
  and env studio, study:chartogne-taillet
  Why: From Chartogne-Taillet: one reveal in which colour arrives and changes
  what you are looking at. From drei: light passing through thick material and
  placed light cards. It is the most beautiful of the four, but it proves the
  material and not the fit, and live transmission is the heaviest effect on a
  phone. The window light is kept, with the colour depth baked.
- two-rooms: The visitor walks the frame through the atelier, choosing the
  measuring room or the making room.
  Answers: The camera passes the doorway and the same frame waits on the next
  surface at its next stage: paper measurements, cut front, fitted lenses.
  From: tech:open-motion-scroll#One element across waypoints
  (github.com/codrops/OneElementScroll), study:oryzo,
  tech:open-3d-drei#Scroll-bound 3D scene
  Why: One object travelling between places explains that everything happens
  under one roof. Not picked for the opening because the rooms are real and
  must come from the client's own photographs, and none are filed. It suits
  the chapter after the opening once they are.

Picked line-up: It is the only idea whose movement is the message. The first
glance gives one calm, desirable frame; the smallest move shows it is not
whole yet; one scroll makes it real. It answers a pointer, a finger and a
scroll without instructions, and headline and booking button are usable
throughout. It is also light: about eight small meshes, no live glass effect
and no room to download.

Tool: three.js. One hero on an otherwise static page needs plain three.js, not
a React app. The alignment is worked out from the live camera at every screen
shape, and pointer, press and scroll must drive the same parts in one canvas.
explode-product moves parts away from the whole and has no viewpoint
alignment. clip-scrub plays a fixed clip, so its alignment would break when
the phone camera changes. Words use CSS only, so there is one animation
engine.

### Plan

- rest: English desktop: the approved headline and lead on the left as real
  HTML, with 'Book a fitting' (WhatsApp) below; the frame on the right at
  about 52% of the width, on a sand surface in low window light. Arabic: words
  right, frame left, light and camera side recomposed, the frame itself never
  flipped. The poster is this exact view and paints first; the canvas fades in
  over it when ready, with no loader. Parts sit along the camera's own sight
  lines, each scaled for its distance, so they read as one frame. Once only,
  the view drifts 4 degrees off line and back in 1.6 s, showing the secret
  without a hint label. Any input interrupts it. Then nothing moves and
  drawing stops.
- pointer: Moving across the stage shifts the viewpoint up to 6 degrees
  sideways and 3 up or down, eased with a soft spring. Gaps open between
  front, lenses, hinges and arms, and their shadows separate. On leaving, the
  parts ease back into line in about 0.6 s. The part under the pointer catches
  a little more window light and its name shows beside it. The system cursor
  stays.
- press: Pressing the bridge, front or an arm, or its matching text button
  (Bridge, Width, Arms), first closes the parts into a whole frame, then
  brings the camera to that part. The part moves from a poor fit to a good
  one: the bridge narrows, the front widens, or the arms open. One short line
  names the problem it solves. A slider then lets the visitor move that part
  by hand. No millimetres are shown, and the line says the real measuring is
  done in the shop. Buttons respond at once with a slight press and brighter
  label. 'Book a fitting' opens WhatsApp in the same tab and never waits for
  the scene.
- scroll: The page keeps its native scroll; the stage is sticky inside a
  220svh section and only reads the position. 0 to 15%: the view swings off
  line and the parts are plainly separate. 15 to 70%: lenses enter the front,
  hinges seat, arms arrive, each slowing as it meets. 70 to 100%: the camera
  comes round to three-quarter, the frame settles on the sand and the shadows
  become one. 'Measured.', 'Cut.' and 'Fitted.' arrive as whole words at their
  own stage, in both languages. Stopping holds any pose; scrolling up takes it
  apart again. The next chapter begins on deep green, with the finished frame
  carried across the change.
- enter: Opening a part adds one history entry with a fragment such as
  #bridge. It is a state of this page, not a separate page or a crawlable
  link. The camera travels in within 0.7 s while the headline steps back to
  40% strength; the part's line, slider and close button appear beside it, and
  focus moves to that panel. Opening the page at #bridge shows the part
  directly.
- back: Browser back, Escape or the close button returns the camera to where
  the scroll position says it should be, restores the headline, clears the
  fragment and puts focus back on the button that opened it. Scroll position
  does not change. Scrolling while a part is open closes it the same way.
- phone: Recomposed for upright: headline and lead at the top, the frame
  across about 88% of the width in the middle, 'Book a fitting' below it, all
  within 390 by 844. Alignment is recalculated for the portrait camera, so the
  illusion holds. A sideways drag on the frame shifts the view; vertical
  swipes always scroll the page. The section shortens to 180svh and the finish
  is closer to front-on so the frame stays large. Bridge, Width and Arms are
  plain text buttons with 44 px targets under the frame, and an opened part
  uses the lower third. No motion-sensor permission is requested.
- keyboard: Tab order: header, booking button, Bridge, Width, Arms. Focusing a
  part button lights that part. Enter or Space opens it, arrow keys move the
  slider, Escape closes it. Page Down, Home, End and find-in-page work
  normally. Focus is a clear 3 px ring. The canvas has a text description, and
  every word exists in HTML.
- reducedMotion: No drift, pointer shift, camera travel or sticky section.
  Three Blender stills with their words stack in normal flow: the aligned
  frame, the parts apart, the finished frame. The part buttons still work,
  swapping to a still of that part with its line and no animation.
- lighter: First step down: pixel ratio 1.5, simpler lens reflections, half-
  size shadow textures. If frames still run over 33 ms, or there is no WebGL,
  data saving is on or the page is inside a social app's browser, the three
  stills replace the scene, cross-fading with scroll where supported. Drawing
  stops off screen, in a hidden tab and whenever nothing changes. A lost
  graphics context returns to the poster.
- fps: {'desktop': 60, 'phone': 30}
- weightKb: 850

### Needs a module no ready part does

- Sight-line alignment: place each part along the ray from the resting camera,
  scale it for its distance, recalculate on resize, and blend it to its true
  position. (No opened part has it. explode-product separates parts along a
  spread, and clip-scrub plays a fixed clip that cannot adapt to the portrait
  camera.)
- Viewpoint control: pointer shift, sideways touch drag that leaves vertical
  scrolling alone, the single opening drift, and return to line. (The opened
  parts respond to scroll, click or hover, not to a changing viewpoint.)
- Part opening: camera moves, shape changes, slider, address and browser back,
  focus handling, and one owner deciding between scroll and press. (explode-
  product's hover only lights a part. Neither opened part changes shape or
  handles the address.)
- Scroll reader for the sticky stage, driving assembly, camera, shadow merging
  and the three words from one progress value. (Assembly must share the canvas
  and state with pointer and press, so a separate scroll block cannot drive
  it.)
- Light set-up: a small reflection environment built from window-shaped light
  cards, and an acetate finish using baked depth instead of live transmission.
  (The opened drei techniques are React components; this is a plain three.js
  page, and live transmission costs too much on a phone.)
- Quality steps and fallbacks: first-second frame check, lighter scene,
  scroll-faded stills, lost-context recovery and the reduced-motion layout.
  (The ready parts rest on a single poster, while this opening needs the
  three-still story and working part buttons without the scene.)

Calls and cost (USD): intent 0.53, select 0.77, select-repair 0.76, plan 1.54

# Open source: browser-native motion and bilingual builds

Read from published source code (public repositories), never from a
title. Every licence file was read. Apache-2.0 and MIT entries may be
adapted with credit; entries marked technique only have no licence
file, so no code is taken. These ideas use no library, or open ones.
Speed, Phone and Arabic lines are advice for our build.

### Sliding content swap (github.com/bramus/view-transitions-demos)
- Source: https://github.com/bramus/view-transitions-demos, licence
  Apache-2.0 (adapt with credit); demo path pagination/spa
- Sector: product
- Idea: paging through content slides the old page out and the new
  one in, while the pager bar stays still
- Techniques: view-transition, page-transition, fade-up
- Key code idea: give the content area and the pager their own
  view-transition-name (pager gets none of the slide), then style
  the old and new pseudo-elements of the content with slide-out and
  slide-in keyframes; direction is chosen by a transition type
- Built with: View Transitions, plain CSS
- Speed: no library; the browser takes the two snapshots
- Phone: same code; keep durations under 300 ms [judgment]
- Arabic: swap the slide direction under dir=rtl with a logical
  variable, not two keyframe sets
- Use for: catalogues, listings, step flows

### Cross-page rule (github.com/bramus/view-transitions-demos)
- Source: https://github.com/bramus/view-transitions-demos, licence
  Apache-2.0 (adapt with credit); demo path stack-navigator/mpa
- Sector: product
- Idea: a normal multi-page site gets app-like stack navigation, the
  list sliding under the detail, with no router
- Techniques: view-transition, page-transition
- Key code idea: one at-rule, @view-transition with navigation set to
  auto, opts every same-origin page in; a feature test for the rule
  shows a warning when it is missing; back links become real
  browser-back so the transition runs in reverse
- Built with: CSS @view-transition, Navigation API
- Speed: no JavaScript routing; pages stay server-rendered
- Phone: works as is; mobile browsers add their own back swipe
- Arabic: reverse the slide axis; back swipe edge is the right
- Use for: brochure sites, shops, multi-page launches

### Circle reveal from the click (github.com/bramus/view-transitions-demos)
- Source: https://github.com/bramus/view-transitions-demos, licence
  Apache-2.0 (adapt with credit); demo path circle/spa
- Sector: studio
- Idea: the next view grows as a circle out of the exact point the
  visitor clicked, like a theme or page change that follows the hand
- Techniques: view-transition, mask-reveal, page-transition
- Key code idea: store the last click point; on the transition's
  ready promise animate the new root's clip-path from a zero circle
  at that point to a circle whose radius is the distance to the
  farthest corner; the default cross-fade is switched off
- Built with: document.startViewTransition, Web Animations
- Speed: one clip-path animation on one layer
- Phone: use the touch point; fall back to the centre when none
- Arabic: no change; the origin is the pointer, not an edge
- Use for: theme switches, language switch, section changes

### Video that survives a page change (github.com/bramus/view-transitions-demos)
- Source: https://github.com/bramus/view-transitions-demos, licence
  Apache-2.0 (adapt with credit); demo path video/mpa
- Sector: media
- Idea: a playing video keeps its time and state as the visitor
  moves to another page, so the player seems to stay in place
- Techniques: view-transition, video-hero, page-transition
- Key code idea: on pageswap save currentTime, paused and muted to
  session storage when a transition exists; on pagereveal restore
  them on the new page's video and play on from there
- Built with: pageswap and pagereveal events, sessionStorage
- Speed: poster shown first; the new video is already prepared
- Phone: autoplay rules need muted; keep it muted by default
- Arabic: captions mirror; the player controls stay left to right
- Use for: film, hospitality and showreel sites

### Items glide to place (github.com/bramus/view-transitions-demos)
- Source: https://github.com/bramus/view-transitions-demos, licence
  Apache-2.0 (adapt with credit); demo path sortable/v-t-group
- Sector: product
- Idea: reordering or filtering a list makes each item glide to its
  new position instead of jumping
- Techniques: view-transition, drag, bento
- Key code idea: every item carries its own unique
  view-transition-name (album-1 and so on); the code only reorders
  the DOM inside one startViewTransition callback and the browser
  does the movement
- Built with: View Transitions, a few lines of JavaScript
- Speed: limit to the visible items; names on 100 items are costly
- Phone: same code; touch drag needs pointer events
- Arabic: order mirrors; the animation does not change
- Use for: filterable galleries, shops, sortable dashboards

### Page versus element transitions (github.com/argyleink/morphull)
- Source: https://github.com/argyleink/morphull, licence MIT (adapt
  with credit)
- Sector: product
- Idea: a slide deck whose pages either morph shared elements or
  take a full-page effect, chosen by one attribute
- Techniques: view-transition, page-transition, editorial
- Key code idea: an attribute on the root (page or element) selects
  the CSS: page mode animates the root pair (circle in, fade and
  scale out), element mode names the first heading, paragraph and
  snippet so they morph; a direction attribute handles back, forward
  and reload
- Built with: Astro view transitions, CSS custom animations
- Speed: only the first of each element is named, keeping snapshots few
- Phone: element mode for small screens, shorter timing
- Arabic: the direction attribute must flip under rtl
- Use for: presentations, decks, long guides

### CSS scroll chrome (github.com/dontdevpanic/wildwuchs-heilpflanzengarten)
- Source: https://github.com/dontdevpanic/wildwuchs-heilpflanzengarten,
  licence MIT (adapt with credit)
- Sector: hotel
- Idea: a garden site where the header shrinks, a progress bar fills
  and the hero drifts, all driven by the scroll with no script
- Techniques: css-scroll-driven, parallax, minimal
- Key code idea: animation-timeline scroll(root) with an
  animation-range of the first 80 to 120 pixels shrinks the header
  and logo; a second animation grows a bar's width over the whole
  page; hero parallax uses a range of 0 to 80vh
- Built with: CSS animation-timeline, animation-range
- Speed: runs on the compositor; zero JavaScript on the scroll path
- Phone: same CSS; shorten ranges on short screens
- Arabic: the progress bar grows from the right with logical origin
- Use for: hotels, clinics, calm brand sites

### View-timeline reveals (github.com/dontdevpanic/wildwuchs-heilpflanzengarten)
- Source: https://github.com/dontdevpanic/wildwuchs-heilpflanzengarten,
  licence MIT (adapt with credit)
- Sector: hotel
- Idea: sections rise, slide, clip open and count up as they enter,
  and browsers without the feature still get a simple fade
- Techniques: css-scroll-driven, mask-reveal, counter, fade-up
- Key code idea: animation-timeline view() with ranges such as entry
  0% to entry 50%; clip-path inset(0 100% 0 0) opens to zero; a
  registered custom property (at-property) animates stat numbers;
  staggered ranges (entry 50, 52, 55, 57) make cards rise in order;
  an IntersectionObserver path serves unsupported browsers
- Built with: CSS view-timeline, @property, IntersectionObserver
- Speed: no libraries; fonts self-hosted
- Phone: same CSS; counters stay as plain numbers if unsupported
- Arabic: the site is German and English; clip direction must flip
- Use for: wellness, retail and any content-led brief

### Bilingual marquee (github.com/REALAVAT/ember-saffron)
- Source: https://github.com/REALAVAT/ember-saffron, no licence file,
  technique only
- Sector: restaurant
- Idea: a ticker of dish words in English or Arabic, chosen by the
  page language
- Techniques: marquee, minimal
- Key code idea: the word list is duplicated in two identical groups
  so the loop is seamless; each word has dir=auto; the track is
  switched off for reduced motion; the whole strip is hidden from
  screen readers
- Built with: CSS keyframes, Tailwind, next-intl
- Speed: no JavaScript animation; two copies only
- Phone: smaller type, slower speed
- Arabic: dir=auto per word, and the scroll direction reverses
- Use for: restaurants, events, brand strips

### Word-by-word reveal safe for Arabic (github.com/REALAVAT/ember-saffron)
- Source: https://github.com/REALAVAT/ember-saffron, no licence file,
  technique only
- Sector: restaurant
- Idea: headings rise into view word by word, and the code says it
  splits by words, never letters, so Arabic ligatures stay joined
- Techniques: split-text, mask-reveal, fade-up
- Key code idea: split on spaces; each word sits in an overflow
  hidden box and slides up on whileInView; the real text is kept for
  readers and the split copy is hidden from them
- Built with: Motion (framer-motion), viewport once with a margin
- Speed: once only; no scroll listener per word
- Phone: same; keep the margin at about 10%
- Arabic: this is the pattern; also drop letter-spacing to zero
- Use for: every bilingual heading

### Reduced-motion parallax (github.com/REALAVAT/ember-saffron)
- Source: https://github.com/REALAVAT/ember-saffron, no licence file,
  technique only
- Sector: restaurant
- Idea: a photograph drifts slightly inside its frame as it passes
- Techniques: parallax, scroll-scrub, editorial
- Key code idea: scroll progress of the frame, from its start at the
  bottom to its end at the top, maps to plus and minus half of a
  strength percentage on y; the hook that reads reduced motion
  turns the travel to zero
- Built with: Motion useScroll and useTransform
- Speed: image scaled a little larger than its frame; preload on hero
- Phone: strength lowered
- Arabic: vertical, so no change
- Use for: any photographic brief

### Cursor with labels and a spring (github.com/REALAVAT/ember-saffron)
- Source: https://github.com/REALAVAT/ember-saffron, no licence file,
  technique only
- Sector: restaurant
- Idea: a ring follows the pointer on a spring and changes into a
  label ("view", "drag") over marked items
- Techniques: custom-cursor, hover-reveal
- Key code idea: only starts when the device has a fine pointer with
  hover and reduced motion is off; a data attribute on a target
  sets the mode and label text; the dot follows exactly, the ring
  follows on a spring
- Built with: Motion values and springs, media queries
- Speed: no re-render on move; values update outside React state
- Phone: not mounted at all
- Arabic: label text per language; ring is symmetric
- Use for: premium restaurant, retail and portfolio sites

### Smooth scroll that stands down (github.com/REALAVAT/ember-saffron)
- Studied only: our builds keep native scroll and use no Lenis (4sh
  item 103).
- Source: https://github.com/REALAVAT/ember-saffron, no licence file,
  technique only
- Sector: restaurant
- Idea: inertia scrolling that is never forced on people who ask
  for less motion, with a shared scroll-to function
- Techniques: smooth-scroll, minimal
- Key code idea: one Lenis instance in a module variable, created
  only when reduced motion is off; a helper scrolls through it when
  present and falls back to native smooth scrolling when not
- Built with: Lenis
- Speed: lerp 0.1; one shared instance, not one per component
- Phone: leave native momentum scroll on touch
- Arabic: horizontal sections must read the direction
- Use for: reference only; our builds keep native scroll

### Arabic font weight and size pairing (github.com/REALAVAT/ember-saffron)
- Source: https://github.com/REALAVAT/ember-saffron, no licence file,
  technique only
- Sector: restaurant
- Idea: a Latin display and body pair, with one Arabic family
  standing in for both under the Arabic language
- Techniques: type-hero, editorial
- Key code idea: font variables are swapped under the language
  selector so the same classes serve both scripts; the Arabic font
  loads with preload off and four weights; letter-spacing set to 0
  for Arabic while Latin display keeps tight tracking
- Built with: next/font, CSS variables, :lang(ar)
- Speed: Arabic font preload off, so Latin visitors never fetch it
- Phone: Arabic body a step larger than Latin at the same size
- Arabic: this is the entry; test the pair on the built page
- Use for: bilingual brand sites

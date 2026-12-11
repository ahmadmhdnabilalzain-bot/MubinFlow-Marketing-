# Open source: grid, menu and layout transitions

Read from published source code (public repositories), never from a
title. Every licence file was read. MIT entries may be adapted with
credit; code that needs GSAP (Flip especially) is rebuilt with Motion
layout animation or View Transitions, so only the idea is taken.
Speed, Phone and Arabic lines are advice for our build.

### Grid cell zooms to full screen (github.com/codrops/GridZoom)
- Source: https://github.com/codrops/GridZoom, licence MIT (adapt
  with credit; needs GSAP, so rebuild)
- Sector: studio
- Idea: a small image grid where choosing a cell grows it to fill
  the screen while the others step away
- Techniques: bento, hover-reveal, mask-reveal
- Key code idea: an IntersectionObserver marks which cells are in
  view; on choice, running tweens on all cells are killed first, the
  chosen cell is pinned fixed in place, then grown over about two
  seconds on a strong expo ease
- Built with: Motion layout animation, CSS view transitions
- Speed: observer limits work to visible cells
- Phone: tap instead of hover; fewer cells per row
- Arabic: grid fills from the right; no other change
- Use for: portfolios and product ranges

### Direction-aware clip hover (github.com/codrops/HoverGrid)
- Source: https://github.com/codrops/HoverGrid, licence MIT (adapt
  with credit; needs GSAP, so rebuild)
- Sector: studio
- Idea: a grid item reveals its picture from the side the pointer
  entered, as a sliding polygon
- Techniques: hover-reveal, mask-reveal, bento
- Key code idea: a map from a direction word (left, right, top,
  bottom) to polygon clip-path values; the item's data attribute
  picks the start polygon and the full box is the end
- Built with: CSS clip-path with transitions, Motion
- Speed: clip-path only, no layout change
- Phone: no hover; reveal on tap or in view
- Arabic: left and right swap under rtl
- Use for: showcase grids and team pages

### Hover grid with split numbers (github.com/codrops/GridItemHoverEffect)
- Source: https://github.com/codrops/GridItemHoverEffect, licence MIT
  (adapt with credit; needs GSAP, so rebuild)
- Sector: studio
- Idea: a grid where a number and a category tag animate letter by
  letter when an item is hovered
- Techniques: hover-reveal, split-text, kinetic-type
- Key code idea: mark the number and category with a splitting
  attribute, collect their char spans per item, and run a short
  stagger on enter and the reverse on leave
- Built with: Motion stagger, a char splitter
- Speed: short strings only; cheap
- Phone: static labels
- Arabic: Arabic category tags animate whole, numbers can be Arabic-
  Indic digits
- Use for: indexes, directories

### Neighbours push away on click (github.com/codrops/PushGridItems)
- Source: https://github.com/codrops/PushGridItems, licence MIT
  (adapt with credit; needs GSAP Flip, so rebuild)
- Sector: studio
- Idea: opening one grid item enlarges its picture and pushes the
  others outward from it
- Techniques: bento, hover-reveal, drag
- Key code idea: lift the chosen item with a high z-index, flip its
  image to the big state, then move every other item by the offset
  between its box and the clicked box, so the push reads as radial
- Built with: Motion layout animation
- Speed: one flip plus transforms on the others
- Phone: the big view becomes a full screen sheet
- Arabic: order mirrors; push logic is geometric
- Use for: products, portfolio

### Make way (github.com/codrops/MakeWayGridEffect)
- Source: https://github.com/codrops/MakeWayGridEffect, licence MIT
  (adapt with credit; needs GSAP, so rebuild)
- Sector: studio
- Idea: selecting a grid item expands it while its neighbours shrink,
  skew and tilt away, more the closer they are
- Techniques: bento, hover-reveal, tilt
- Key code idea: tuning lives in data attributes (scale, skew, max
  rotation, spread, max distance, duration, ease); each neighbour
  is moved by an amount that falls off with its distance
- Built with: Motion, CSS custom properties
- Speed: transforms only; one timeline per click
- Phone: scale only
- Arabic: no change; falls off by distance
- Use for: galleries and menus of products

### Thumbnails flow into a grid (github.com/codrops/GridFlowEffect)
- Source: https://github.com/codrops/GridFlowEffect, licence MIT
  (adapt with credit; needs GSAP Flip, so rebuild)
- Sector: studio
- Idea: a loading and navigation moment where thumbnails fly from a
  stack into their grid positions
- Techniques: preloader, bento, page-transition
- Key code idea: a parent timeline holds one child timeline per item,
  each built from a flip of that item, with staggered starts and
  three different eases in, through and out
- Built with: Motion layout animation, View Transitions
- Speed: doubles as a preloader once the images are decoded
- Phone: fewer items in the flow
- Arabic: flow ends at the right edge
- Use for: portfolio intros, lookbook loads

### Stack becomes grid (github.com/codrops/ImageStackGrid)
- Source: https://github.com/codrops/ImageStackGrid, licence MIT
  (adapt with credit; needs GSAP, so rebuild)
- Sector: studio
- Idea: an intro where a pile of images spreads into a grid
- Techniques: bento, preloader, minimal
- Key code idea: layouts are named grid-template-areas, one for the
  stack, one for the grid, switched by class; a lerped cursor script
  adds a gentle follow
- Built with: CSS grid-template-areas, Motion
- Speed: the same images in both states; no extra loads
- Phone: one column of areas
- Arabic: areas mirror by naming start and end, not left and right
- Use for: intros and starts of portfolios

### Image to grid by distance (github.com/codrops/ImageToGridTransition)
- Source: https://github.com/codrops/ImageToGridTransition, licence
  MIT (adapt with credit; needs GSAP Flip, so rebuild)
- Sector: studio
- Idea: one huge image shrinks to its cell and the other cells
  arrive from beyond the edges
- Techniques: bento, page-transition, preloader
- Key code idea: for each cell, the angle from the screen centre to
  its centre (atan2) turns an extra distance into x and y offsets,
  so cells start outside in their own direction
- Built with: Motion layout animation, trigonometry
- Speed: one image does the work; cells fade in
- Phone: radial offsets scale with the screen size
- Arabic: no change; geometric
- Use for: entrance sequences

### Image grows to content on scroll (github.com/codrops/ImageToContent)
- Source: https://github.com/codrops/ImageToContent, licence MIT
  (adapt with credit; needs GSAP, so rebuild)
- Sector: product
- Idea: as the page scrolls, a picture turns from a card into the
  top of an article
- Techniques: scroll-scrub, view-transition, editorial
- Key code idea: a flip recorded between card and article layouts,
  scrubbed on scroll; the inner image scales from the top edge
- Built with: Motion, CSS view transitions, Lenis
- Speed: one image, one transform
- Phone: article layout only
- Arabic: article text blocks flow right to left
- Use for: magazines, case studies

### Menu rows to a preview grid (github.com/codrops/MenuToGrid)
- Source: https://github.com/codrops/MenuToGrid, licence MIT (adapt
  with credit; needs GSAP Flip, so rebuild)
- Sector: studio
- Idea: a text menu whose rows show thumbnails on hover; choosing
  one sends all the thumbnails into a content grid
- Techniques: hover-reveal, bento, page-transition
- Key code idea: running tweens on a row are killed before a new
  one starts; mouseenter and mouseleave are separate timelines with
  a negative stagger; the grid state comes from a flip
- Built with: Motion layout animation
- Speed: thumbnails are the same files as the grid
- Phone: tap shows the grid; no hover rows
- Arabic: menu text aligns right; thumbnails mirror
- Use for: navigation for portfolios and archives

### Image tiles menu (github.com/codrops/ImageTilesMenu)
- Source: https://github.com/codrops/ImageTilesMenu, licence MIT
  (adapt with credit; needs GSAP, so rebuild)
- Sector: studio
- Idea: choosing a menu item turns a mosaic of tiles into one whole
  image, with the title letters arriving in order
- Techniques: mask-reveal, split-text, page-transition
- Key code idea: a CSS grid template from row and column counts
  holds the tiles; a stagger turns them into one picture; will-change
  is set on the animated text only
- Built with: CSS grid, Motion
- Speed: tiles are slices of one image
- Phone: fewer tiles
- Arabic: title letters not split; stagger from the right
- Use for: menus of case studies

### Menu thumbnail stack (github.com/codrops/MenuThumbStackAnimation)
- Source: https://github.com/codrops/MenuThumbStackAnimation, licence
  MIT (adapt with credit; needs GSAP, so rebuild)
- Sector: studio
- Idea: a vertical pile of thumbnails, each slightly rotated, spreads
  into an arranged set when the menu opens
- Techniques: hover-reveal, bento, page-transition
- Key code idea: each thumb gets a random angle of 3 to 7 degrees,
  alternating sign, and stored x and y targets in data attributes
- Built with: Motion, CSS transforms
- Speed: small thumbnails only
- Phone: pile only, no spread
- Arabic: spread direction mirrors
- Use for: menus and navigation for creative sites

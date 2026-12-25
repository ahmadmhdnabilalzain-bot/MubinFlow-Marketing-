# Webflow: stories and editorial pages

Read from live sites with a browser: headings, libraries, media counts
and weight. Effects inferred, not source. Technique only. Where a source
uses Lenis it is studied only: our builds keep native scroll.

### Epicurrence site rebuild (201 (https://epicurrence-site-rebuild.webflow.io/)
- Sector: story
- Idea: a travel story page: giant statements ('Inhale. Exhale.') over a
  background video, told in long scroll chapters
- Techniques: video-hero, fade-up, editorial
- Built with: likely a compressed looping video, Motion reveals
- Speed: one video and a long page; poster and preload=none; first read about
  1710 ms
- Phone: poster image instead of autoplay video; one column
- Arabic: mirror the timeline or reading order; Arabic headline in a font with
  matching weight; dates in the chosen numerals
- Use for: outdoor, tourism and wellness brands

### history of animation (https://history-of-animation.webflow.io/)
- Sector: story
- Idea: a very long illustrated timeline from 30,000 B.C. to film, one era per
  block
- Techniques: scroll-scrub, editorial, fade-up
- Built with: likely CSS scroll-driven animation, lazy images
- Speed: about 40,000 px of page and heavy images; lazy-load every figure and
  cap image width; first read about 1427 ms
- Phone: keep native scroll, drop pinning if it fights the browser bar; the read
  at 390 px had sideways overflow, so fix it
- Arabic: mirror the timeline or reading order; Arabic headline in a font with
  matching weight; dates in the chosen numerals
- Use for: museums, education and brand history pages

### The Goonies (https://the-goonies.webflow.io/)
- Sector: story
- Idea: a film fan page: plot, characters and clips in vertical chapters with
  several videos
- Techniques: video-hero, scroll-pinned, editorial
- Built with: likely sticky sections, short compressed clips
- Speed: four videos and a heavy page (about 26 MB listed); load clips on tap;
  first read about 1276 ms
- Phone: poster image instead of autoplay video; one column
- Arabic: mirror the timeline or reading order; Arabic headline in a font with
  matching weight; dates in the chosen numerals
- Use for: film, series and event pages

### Favorite Albums 2016 (https://favorite-albums-2016.webflow.io/)
- Sector: story
- Idea: a very long ranked list of albums, one block each with art and a short
  note
- Techniques: editorial, fade-up
- Built with: likely lazy images, CSS only
- Speed: about 21,000 px; lazy-load covers; first read about 2027 ms
- Phone: poster image instead of autoplay video; one column
- Arabic: mirror the timeline or reading order; Arabic headline in a font with
  matching weight; dates in the chosen numerals
- Use for: ranked lists, awards and annual reviews

### This is Norway (https://this-is-norway.webflow.io/)
- Sector: story
- Idea: a travel film page: a full-bleed video opens a sticky story, 'This is
  Norway'
- Techniques: video-hero, scroll-pinned, editorial
- Built with: likely compressed video, CSS sticky
- Speed: one video, 3 MB listed; poster first; first read about 938 ms
- Phone: poster image instead of autoplay video; one column
- Arabic: mirror the timeline or reading order; Arabic headline in a font with
  matching weight; dates in the chosen numerals
- Use for: destination and hotel storytelling

### History Virtual Museum (https://history-virtual-museum.webflow.io/)
- Sector: story
- Idea: a museum-style timeline, 'Mankind history explained', chapter by chapter
- Techniques: editorial, scroll-scrub
- Built with: likely CSS scroll-driven animation, lazy images
- Speed: long page, 4.6 MB listed; first read about 1952 ms
- Phone: keep native scroll, drop pinning if it fights the browser bar
- Arabic: mirror the timeline or reading order; Arabic headline in a font with
  matching weight; dates in the chosen numerals
- Use for: museums, heritage and education

### Smooth Scroll Bac (https://smooth-scroll-background-letter-anim.webflow.io/)
- Sector: story
- Idea: a story ('The lighthouse has eyes') where background layers and letters
  animate with inertia scroll
- Techniques: smooth-scroll, split-text, scroll-scrub
- Built with: likely Lenis, CSS scroll-driven animation, word-level splitting
- Speed: 934 KB; light; first read about 934 ms
- Phone: shorter lines, effect kept but with fewer elements
- Arabic: split by word, never by letter, so joined Arabic stays joined; check
  line breaks at the larger Arabic size
- Use for: narrative and campaign pages

// Generated from the catalogue: ranges the spec checker reads.
export default {
 "easings": {
  "out-quart": "cubic-bezier(.25,1,.5,1)",
  "out-expo": "cubic-bezier(.16,1,.3,1)",
  "standard": "cubic-bezier(.2,0,0,1)",
  "in-out": "cubic-bezier(.65,0,.35,1)",
  "linear": "linear",
  "steps": "steps(n, end)",
  "spring": "spring()"
 },
 "families": {
  "out-quart": [
   "out-quart",
   "out-expo",
   "standard"
  ],
  "out-expo": [
   "out-quart",
   "out-expo",
   "standard"
  ],
  "standard": [
   "out-quart",
   "out-expo",
   "standard",
   "in-out"
  ],
  "in-out": [
   "in-out",
   "standard"
  ],
  "linear": [
   "linear"
  ],
  "steps": [
   "steps"
  ],
  "spring": [
   "spring",
   "out-expo"
  ]
 },
 "techniques": {
  "hover-lift": {
   "name": "Hover lift",
   "group": "interface",
   "file": "interface-controls-1",
   "ms": [
    120,
    240
   ],
   "default": 180,
   "ease": "out-quart",
   "scrollLinked": false
  },
  "press-squish": {
   "name": "Press squish",
   "group": "interface",
   "file": "interface-controls-1",
   "ms": [
    80,
    200
   ],
   "default": 120,
   "ease": "out-quart",
   "scrollLinked": false
  },
  "underline-sweep": {
   "name": "Underline sweep",
   "group": "interface",
   "file": "interface-controls-1",
   "ms": [
    180,
    320
   ],
   "default": 240,
   "ease": "out-quart",
   "scrollLinked": false
  },
  "toggle-switch": {
   "name": "Toggle switch",
   "group": "interface",
   "file": "interface-controls-1",
   "ms": [
    120,
    200
   ],
   "default": 160,
   "ease": "standard",
   "scrollLinked": false
  },
  "checkbox-draw": {
   "name": "Checkbox tick draw",
   "group": "interface",
   "file": "interface-controls-1",
   "ms": [
    160,
    300
   ],
   "default": 220,
   "ease": "out-quart",
   "scrollLinked": false
  },
  "menu-dropdown": {
   "name": "Menu dropdown reveal",
   "group": "interface",
   "file": "interface-controls-1",
   "ms": [
    140,
    240
   ],
   "default": 180,
   "ease": "out-quart",
   "scrollLinked": false
  },
  "accordion-rows": {
   "name": "Accordion height",
   "group": "interface",
   "file": "interface-controls-1",
   "ms": [
    180,
    360
   ],
   "default": 260,
   "ease": "standard",
   "scrollLinked": false
  },
  "modal-scale": {
   "name": "Modal scale-in",
   "group": "interface",
   "file": "interface-controls-1",
   "ms": [
    160,
    300
   ],
   "default": 220,
   "ease": "out-expo",
   "scrollLinked": false
  },
  "bottom-sheet": {
   "name": "Bottom sheet slide",
   "group": "interface",
   "file": "interface-controls-2",
   "ms": [
    220,
    400
   ],
   "default": 300,
   "ease": "out-expo",
   "scrollLinked": false
  },
  "toast": {
   "name": "Toast",
   "group": "interface",
   "file": "interface-controls-2",
   "ms": [
    160,
    320
   ],
   "default": 240,
   "ease": "out-quart",
   "scrollLinked": false
  },
  "tabs-indicator": {
   "name": "Tab indicator slide",
   "group": "interface",
   "file": "interface-controls-2",
   "ms": [
    180,
    320
   ],
   "default": 240,
   "ease": "out-quart",
   "scrollLinked": false
  },
  "skeleton-shimmer": {
   "name": "Skeleton shimmer",
   "group": "interface",
   "file": "interface-controls-2",
   "ms": [
    1200,
    2000
   ],
   "default": 1600,
   "ease": "linear",
   "scrollLinked": false
  },
  "loader-ring": {
   "name": "Progress ring loader",
   "group": "interface",
   "file": "interface-controls-2",
   "ms": [
    600,
    1600
   ],
   "default": 1000,
   "ease": "linear",
   "scrollLinked": false
  },
  "ripple-press": {
   "name": "Press ripple",
   "group": "interface",
   "file": "interface-controls-2",
   "ms": [
    350,
    600
   ],
   "default": 450,
   "ease": "out-quart",
   "scrollLinked": false
  },
  "magnetic-button": {
   "name": "Magnetic button",
   "group": "interface",
   "file": "interface-controls-2",
   "ms": [
    200,
    450
   ],
   "default": 300,
   "ease": "out-expo",
   "scrollLinked": false
  },
  "view-crossfade": {
   "name": "View Transition cross-fade",
   "group": "routes",
   "file": "routes-and-lists-1",
   "ms": [
    200,
    400
   ],
   "default": 300,
   "ease": "standard",
   "scrollLinked": false
  },
  "shared-element": {
   "name": "Shared element morph",
   "group": "routes",
   "file": "routes-and-lists-1",
   "ms": [
    300,
    500
   ],
   "default": 400,
   "ease": "standard",
   "scrollLinked": false
  },
  "curtain-wipe": {
   "name": "Curtain wipe",
   "group": "routes",
   "file": "routes-and-lists-1",
   "ms": [
    500,
    900
   ],
   "default": 700,
   "ease": "in-out",
   "scrollLinked": false
  },
  "route-slide-push": {
   "name": "Slide push",
   "group": "routes",
   "file": "routes-and-lists-1",
   "ms": [
    260,
    420
   ],
   "default": 340,
   "ease": "standard",
   "scrollLinked": false
  },
  "flip-reorder": {
   "name": "FLIP list reorder",
   "group": "routes",
   "file": "routes-and-lists-1",
   "ms": [
    240,
    420
   ],
   "default": 320,
   "ease": "out-quart",
   "scrollLinked": false
  },
  "grid-filter-flip": {
   "name": "Grid filter (GSAP Flip)",
   "group": "routes",
   "file": "routes-and-lists-1",
   "ms": [
    300,
    600
   ],
   "default": 450,
   "ease": "out-expo",
   "scrollLinked": false
  },
  "card-expand": {
   "name": "Card expand to panel",
   "group": "routes",
   "file": "routes-and-lists-2",
   "ms": [
    320,
    520
   ],
   "default": 420,
   "ease": "out-expo",
   "scrollLinked": false
  },
  "stagger-list-entry": {
   "name": "Stagger list entry",
   "group": "routes",
   "file": "routes-and-lists-2",
   "ms": [
    240,
    420
   ],
   "default": 320,
   "ease": "out-quart",
   "scrollLinked": false
  },
  "drag-dismiss": {
   "name": "Drag to dismiss with spring back",
   "group": "routes",
   "file": "routes-and-lists-2",
   "ms": [
    200,
    450
   ],
   "default": 300,
   "ease": "out-expo",
   "scrollLinked": false
  },
  "count-up": {
   "name": "Number count-up",
   "group": "routes",
   "file": "routes-and-lists-2",
   "ms": [
    800,
    1800
   ],
   "default": 1200,
   "ease": "out-expo",
   "scrollLinked": false
  },
  "preloader-counter": {
   "name": "Preloader counter",
   "group": "routes",
   "file": "routes-and-lists-2",
   "ms": [
    1200,
    2600
   ],
   "default": 1800,
   "ease": "out-quart",
   "scrollLinked": false
  },
  "reveal-io": {
   "name": "Reveal on enter (IntersectionObserver)",
   "group": "scroll",
   "file": "scroll-1",
   "ms": [
    400,
    800
   ],
   "default": 600,
   "ease": "out-quart",
   "scrollLinked": false
  },
  "reveal-view-timeline": {
   "name": "Reveal with view() timeline",
   "group": "scroll",
   "file": "scroll-1",
   "ms": [
    0,
    0
   ],
   "default": 0,
   "ease": "linear",
   "scrollLinked": true
  },
  "scroll-progress-bar": {
   "name": "Scroll progress bar",
   "group": "scroll",
   "file": "scroll-1",
   "ms": [
    0,
    0
   ],
   "default": 0,
   "ease": "linear",
   "scrollLinked": true
  },
  "sticky-pin-steps": {
   "name": "Sticky pin with steps",
   "group": "scroll",
   "file": "scroll-1",
   "ms": [
    0,
    0
   ],
   "default": 0,
   "ease": "linear",
   "scrollLinked": true
  },
  "text-fill-scrub": {
   "name": "Text fill on scroll",
   "group": "scroll",
   "file": "scroll-1",
   "ms": [
    0,
    0
   ],
   "default": 0,
   "ease": "linear",
   "scrollLinked": true
  },
  "parallax-layers": {
   "name": "Parallax layers (CSS)",
   "group": "scroll",
   "file": "scroll-1",
   "ms": [
    0,
    0
   ],
   "default": 0,
   "ease": "linear",
   "scrollLinked": true
  },
  "horizontal-scroll": {
   "name": "Horizontal scroll section",
   "group": "scroll",
   "file": "scroll-1",
   "ms": [
    0,
    0
   ],
   "default": 0,
   "ease": "linear",
   "scrollLinked": true
  },
  "image-sequence": {
   "name": "Image sequence scrub",
   "group": "scroll",
   "file": "scroll-1",
   "ms": [
    0,
    0
   ],
   "default": 0,
   "ease": "linear",
   "scrollLinked": true
  },
  "clip-image-reveal": {
   "name": "Clip-path image reveal",
   "group": "scroll",
   "file": "scroll-2",
   "ms": [
    700,
    1400
   ],
   "default": 1000,
   "ease": "out-expo",
   "scrollLinked": false
  },
  "mask-text-reveal": {
   "name": "Line mask reveal",
   "group": "scroll",
   "file": "scroll-2",
   "ms": [
    600,
    1000
   ],
   "default": 800,
   "ease": "out-expo",
   "scrollLinked": false
  },
  "snap-carousel-scale": {
   "name": "Snap carousel with scale",
   "group": "scroll",
   "file": "scroll-2",
   "ms": [
    0,
    0
   ],
   "default": 0,
   "ease": "linear",
   "scrollLinked": true
  },
  "header-hide": {
   "name": "Header hides on scroll down",
   "group": "scroll",
   "file": "scroll-2",
   "ms": [
    200,
    320
   ],
   "default": 260,
   "ease": "standard",
   "scrollLinked": false
  },
  "zoom-through-hero": {
   "name": "Zoom-through hero",
   "group": "scroll",
   "file": "scroll-2",
   "ms": [
    0,
    0
   ],
   "default": 0,
   "ease": "linear",
   "scrollLinked": true
  },
  "marquee-loop": {
   "name": "Marquee loop",
   "group": "scroll",
   "file": "scroll-2",
   "ms": [
    20000,
    45000
   ],
   "default": 30000,
   "ease": "linear",
   "scrollLinked": false
  },
  "gsap-pin-scrub": {
   "name": "GSAP pin and scrub",
   "group": "scroll",
   "file": "scroll-2",
   "ms": [
    0,
    0
   ],
   "default": 0,
   "ease": "linear",
   "scrollLinked": true
  },
  "gsap-batch-reveal": {
   "name": "GSAP batch reveal",
   "group": "scroll",
   "file": "scroll-2",
   "ms": [
    500,
    900
   ],
   "default": 700,
   "ease": "out-quart",
   "scrollLinked": false
  },
  "lenis-smooth": {
   "name": "Lenis smooth scroll",
   "group": "scroll",
   "file": "scroll-3",
   "ms": [
    0,
    0
   ],
   "default": 0,
   "ease": "out-expo",
   "scrollLinked": true
  },
  "scroll-counter": {
   "name": "Scroll-linked counter",
   "group": "scroll",
   "file": "scroll-3",
   "ms": [
    800,
    1800
   ],
   "default": 1200,
   "ease": "out-expo",
   "scrollLinked": false
  },
  "sticky-card-stack": {
   "name": "Sticky card stack",
   "group": "scroll",
   "file": "scroll-3",
   "ms": [
    0,
    0
   ],
   "default": 0,
   "ease": "linear",
   "scrollLinked": true
  },
  "section-colour-shift": {
   "name": "Section colour shift",
   "group": "scroll",
   "file": "scroll-3",
   "ms": [
    400,
    800
   ],
   "default": 600,
   "ease": "standard",
   "scrollLinked": false
  },
  "scroll-path-draw": {
   "name": "Path draw on scroll",
   "group": "scroll",
   "file": "scroll-3",
   "ms": [
    0,
    0
   ],
   "default": 0,
   "ease": "linear",
   "scrollLinked": true
  },
  "split-panel-open": {
   "name": "Split panels open",
   "group": "scroll",
   "file": "scroll-3",
   "ms": [
    0,
    0
   ],
   "default": 0,
   "ease": "linear",
   "scrollLinked": true
  },
  "velocity-skew": {
   "name": "Scroll velocity skew",
   "group": "scroll",
   "file": "scroll-3",
   "ms": [
    150,
    400
   ],
   "default": 250,
   "ease": "out-quart",
   "scrollLinked": false
  },
  "dot-nav-snap": {
   "name": "Snap sections with dot index",
   "group": "scroll",
   "file": "scroll-3",
   "ms": [
    200,
    400
   ],
   "default": 300,
   "ease": "standard",
   "scrollLinked": false
  },
  "split-words-stagger": {
   "name": "Word stagger (any script)",
   "group": "type",
   "file": "type-1",
   "ms": [
    400,
    800
   ],
   "default": 600,
   "ease": "out-quart",
   "scrollLinked": false
  },
  "split-words-arabic": {
   "name": "Arabic word stagger (right to left)",
   "group": "type",
   "file": "type-1",
   "ms": [
    400,
    800
   ],
   "default": 600,
   "ease": "out-quart",
   "scrollLinked": false
  },
  "split-chars-latin": {
   "name": "Character stagger (Latin only)",
   "group": "type",
   "file": "type-1",
   "ms": [
    350,
    700
   ],
   "default": 500,
   "ease": "out-expo",
   "scrollLinked": false
  },
  "scramble-decode": {
   "name": "Scramble decode",
   "group": "type",
   "file": "type-1",
   "ms": [
    600,
    1200
   ],
   "default": 900,
   "ease": "linear",
   "scrollLinked": false
  },
  "variable-weight-hover": {
   "name": "Variable weight hover",
   "group": "type",
   "file": "type-1",
   "ms": [
    160,
    320
   ],
   "default": 240,
   "ease": "out-quart",
   "scrollLinked": false
  },
  "kinetic-rows": {
   "name": "Kinetic type rows",
   "group": "type",
   "file": "type-2",
   "ms": [
    12000,
    30000
   ],
   "default": 20000,
   "ease": "linear",
   "scrollLinked": false
  },
  "typewriter-steps": {
   "name": "Typewriter by clip",
   "group": "type",
   "file": "type-2",
   "ms": [
    1200,
    3200
   ],
   "default": 2000,
   "ease": "steps",
   "scrollLinked": false
  },
  "gradient-sweep-text": {
   "name": "Gradient sweep text",
   "group": "type",
   "file": "type-2",
   "ms": [
    2500,
    6000
   ],
   "default": 4000,
   "ease": "linear",
   "scrollLinked": false
  },
  "odometer-digits": {
   "name": "Odometer digits",
   "group": "type",
   "file": "type-2",
   "ms": [
    500,
    1200
   ],
   "default": 800,
   "ease": "out-expo",
   "scrollLinked": false
  },
  "blur-focus-in": {
   "name": "Blur focus-in",
   "group": "type",
   "file": "type-2",
   "ms": [
    500,
    900
   ],
   "default": 700,
   "ease": "out-expo",
   "scrollLinked": false
  },
  "outline-draw": {
   "name": "Outline draw",
   "group": "type",
   "file": "type-2",
   "ms": [
    900,
    2000
   ],
   "default": 1400,
   "ease": "in-out",
   "scrollLinked": false
  },
  "highlight-draw": {
   "name": "Marker highlight",
   "group": "type",
   "file": "type-2",
   "ms": [
    400,
    800
   ],
   "default": 600,
   "ease": "out-quart",
   "scrollLinked": false
  },
  "card-tilt": {
   "name": "Pointer tilt card",
   "group": "3d",
   "file": "canvas-and-3d-1",
   "ms": [
    200,
    450
   ],
   "default": 300,
   "ease": "out-expo",
   "scrollLinked": false
  },
  "flip-card-3d": {
   "name": "Card flip",
   "group": "3d",
   "file": "canvas-and-3d-1",
   "ms": [
    450,
    800
   ],
   "default": 600,
   "ease": "in-out",
   "scrollLinked": false
  },
  "css-carousel-3d": {
   "name": "CSS 3D carousel",
   "group": "3d",
   "file": "canvas-and-3d-1",
   "ms": [
    600,
    1000
   ],
   "default": 800,
   "ease": "out-expo",
   "scrollLinked": false
  },
  "spotlight-glow": {
   "name": "Cursor spotlight",
   "group": "3d",
   "file": "canvas-and-3d-1",
   "ms": [
    100,
    250
   ],
   "default": 150,
   "ease": "linear",
   "scrollLinked": false
  },
  "particle-field": {
   "name": "Particle field",
   "group": "3d",
   "file": "canvas-and-3d-1",
   "ms": [
    0,
    0
   ],
   "default": 0,
   "ease": "linear",
   "scrollLinked": true
  },
  "shader-hover-warp": {
   "name": "Shader hover warp",
   "group": "3d",
   "file": "canvas-and-3d-1",
   "ms": [
    300,
    800
   ],
   "default": 500,
   "ease": "out-expo",
   "scrollLinked": false
  },
  "ripple-displace": {
   "name": "Ripple displacement",
   "group": "3d",
   "file": "canvas-and-3d-1",
   "ms": [
    600,
    1500
   ],
   "default": 1000,
   "ease": "out-quart",
   "scrollLinked": false
  },
  "noise-gradient-bg": {
   "name": "Noise gradient background",
   "group": "3d",
   "file": "canvas-and-3d-2",
   "ms": [
    0,
    0
   ],
   "default": 0,
   "ease": "linear",
   "scrollLinked": true
  },
  "turntable-orbit": {
   "name": "Turntable with drag orbit",
   "group": "3d",
   "file": "canvas-and-3d-2",
   "ms": [
    0,
    0
   ],
   "default": 0,
   "ease": "linear",
   "scrollLinked": true
  },
  "depth-cursor-layers": {
   "name": "Depth layers follow cursor",
   "group": "3d",
   "file": "canvas-and-3d-2",
   "ms": [
    200,
    600
   ],
   "default": 400,
   "ease": "out-expo",
   "scrollLinked": false
  },
  "burst-confetti": {
   "name": "Burst on success",
   "group": "3d",
   "file": "canvas-and-3d-2",
   "ms": [
    900,
    1600
   ],
   "default": 1200,
   "ease": "out-quart",
   "scrollLinked": false
  },
  "svg-morph": {
   "name": "SVG path morph",
   "group": "3d",
   "file": "canvas-and-3d-2",
   "ms": [
    240,
    500
   ],
   "default": 360,
   "ease": "in-out",
   "scrollLinked": false
  },
  "cursor-follower": {
   "name": "Cursor follower",
   "group": "3d",
   "file": "canvas-and-3d-2",
   "ms": [
    150,
    400
   ],
   "default": 250,
   "ease": "out-quart",
   "scrollLinked": false
  },
  "logo-reveal-wipe": {
   "name": "Logo wipe reveal",
   "group": "video",
   "file": "video-1",
   "ms": [
    600,
    1200
   ],
   "default": 900,
   "ease": "out-expo",
   "scrollLinked": false
  },
  "lower-third-slide": {
   "name": "Lower third slide",
   "group": "video",
   "file": "video-1",
   "ms": [
    300,
    500
   ],
   "default": 400,
   "ease": "out-quart",
   "scrollLinked": false
  },
  "before-after-wipe": {
   "name": "Before and after wipe",
   "group": "video",
   "file": "video-1",
   "ms": [
    1000,
    1800
   ],
   "default": 1400,
   "ease": "in-out",
   "scrollLinked": false
  },
  "end-card-pulse": {
   "name": "End card button pulse",
   "group": "video",
   "file": "video-1",
   "ms": [
    400,
    900
   ],
   "default": 600,
   "ease": "in-out",
   "scrollLinked": false
  },
  "kinetic-headline-beats": {
   "name": "Kinetic headline on beats",
   "group": "video",
   "file": "video-1",
   "ms": [
    200,
    400
   ],
   "default": 300,
   "ease": "out-expo",
   "scrollLinked": false
  },
  "caption-word-highlight": {
   "name": "Caption with word highlight",
   "group": "video",
   "file": "video-1",
   "ms": [
    100,
    200
   ],
   "default": 150,
   "ease": "linear",
   "scrollLinked": false
  },
  "price-pop-spring": {
   "name": "Price pop with spring",
   "group": "video",
   "file": "video-2",
   "ms": [
    350,
    700
   ],
   "default": 500,
   "ease": "spring",
   "scrollLinked": false
  },
  "stat-count-card": {
   "name": "Stat count card",
   "group": "video",
   "file": "video-2",
   "ms": [
    800,
    1800
   ],
   "default": 1200,
   "ease": "out-expo",
   "scrollLinked": false
  },
  "ken-burns-push": {
   "name": "Ken Burns push-in",
   "group": "video",
   "file": "video-2",
   "ms": [
    3000,
    8000
   ],
   "default": 5000,
   "ease": "linear",
   "scrollLinked": false
  },
  "xfade-slide": {
   "name": "Slide transition between clips",
   "group": "video",
   "file": "video-2",
   "ms": [
    250,
    600
   ],
   "default": 400,
   "ease": "linear",
   "scrollLinked": false
  },
  "loop-gradient-bg": {
   "name": "Seamless looping gradient",
   "group": "video",
   "file": "video-2",
   "ms": [
    4000,
    10000
   ],
   "default": 6000,
   "ease": "linear",
   "scrollLinked": false
  },
  "lottie-pop-in": {
   "name": "Lottie pop-in on view",
   "group": "video",
   "file": "video-2",
   "ms": [
    400,
    800
   ],
   "default": 600,
   "ease": "out-expo",
   "scrollLinked": false
  }
 },
 "groups": {
  "interface": {
   "ms": [
    80,
    2000
   ]
  },
  "routes": {
   "ms": [
    200,
    2600
   ]
  },
  "scroll": {
   "ms": [
    150,
    45000
   ]
  },
  "type": {
   "ms": [
    160,
    30000
   ]
  },
  "3d": {
   "ms": [
    100,
    1600
   ]
  },
  "video": {
   "ms": [
    100,
    10000
   ]
  }
 }
};

// The six stand-in orders of W-CAP-WEB-ORDERS: each a fictional UAE
// business (nothing here is a client's) whose concept asks for a few
// of the blocks no real order had placed yet. `blocks` is what the
// concept asks for; the live run reports which the model placed.
const intake = (name, city, summary, goal) => ({ brief: {
  businessName: name, city, summary, goal,
  audience: 'Residents and offices in Dubai, Sharjah and Abu Dhabi.',
  tone: 'Warm, exact and quiet. Craft-led, never loud.',
  languages: 'English page; an Arabic page is a second file.' },
deliverables: { list: [`One English landing page that shows the name ${
  name} in its header, a hero, three sections and a footer.`] },
transcript: `Owner: ${summary} ${goal} The name on the page is ${name}.` });

const concept = (name, idea, treatment, palette) => ({ id: 'c1', name,
  centralIdea: idea, palette, layout: ['header with the wordmark', 'hero',
    'section one', 'section two', 'section three'],
  heroTreatment: `${treatment} Each block holds its real words as the `
    + 'fallback; place every block named once and no other block.',
  lookAndFeel: 'Quiet paper tones, one accent, large type, slow motion.' });

const ME = (slug, name) => ({ client: `stand-in-${slug}`, name,
  origin: `https://${slug}.example` });

export const SETS = {
  fx: { standIn: ME('noor-print', 'Noor Print Studio'),
    intake: intake('Noor Print Studio', 'Sharjah, Industrial Area 4',
      'A small risograph and letterpress studio in Sharjah that prints '
      + 'posters, cards and zines for local makers.',
      'Book print runs and sell the monthly poster club.'),
    concept: concept('Ink on paper', 'Every print is pulled by hand.',
      'Place these blocks, each once. The hero headline is the block '
      + 'text-gl (mode warp) with the words Noor Print Studio. Behind '
      + 'the header strap line place the block bg-retro (kind crt) in a '
      + 'band with a min-height. The pictures strip is the block '
      + 'cursor-image (mode trail) holding the order\'s four pictures. '
      + 'The portfolio is the block gallery-fx (mode masonry) with the '
      + 'same four pictures, each with width, height and alt. The '
      + 'poster club button is the block micro-tactile (mode hold) '
      + 'labelled Hold to join. The card of the month is the block '
      + 'paper-fx (mode flip) with a front and a back face.',
      ['211F1C', 'F3EDE2', 'B5472E']),
    blocks: ['text-gl', 'bg-retro', 'cursor-image', 'gallery-fx',
      'micro-tactile', 'paper-fx'], pictures: 4 },
  fit: { standIn: ME('volt-bay', 'Volt Bay Charging'),
    intake: intake('Volt Bay Charging', 'Dubai, Al Quoz',
      'A fast-charging hub for electric cars in Al Quoz with a lounge '
      + 'and bays open all night.',
      'Bring drivers to the hub and sell lounge memberships.'),
    concept: concept('Open all night', 'The bays never close.',
      'Place these blocks, each once. The hero is the block electric '
      + '(kind bolt) behind the headline Open all night, in a band with '
      + 'a min-height. The strap line under the headline is the block '
      + 'text-glyph (mode outline) holding the words Charging bays, '
      + 'Al Quoz.',
      ['0F1316', 'F4F6F8', '8A8F98']),
    blocks: ['electric', 'text-glyph'], pictures: 1 },
  ui: { standIn: ME('dunes-cycles', 'Dunes Cycles'),
    intake: intake('Dunes Cycles', 'Dubai, Al Quoz',
      'A bicycle workshop in Al Quoz that services and builds bikes and '
      + 'runs Friday desert rides.',
      'Book services and fill Friday ride places.'),
    concept: concept('Built for the sand', 'We tune bikes for the dunes.',
      'Place these blocks, each once. The hero is the block shader-extra '
      + '(shader grid-dot-orbit) behind the headline. A reading bar over '
      + 'the page is the block site-utils (mode progress). The service '
      + 'steps are the block scene-variables with one range input '
      + 'inside it that drives a variable called tension and a line of '
      + 'text styled by it. The ride status is the block ui-motion-piece '
      + '(id loader-ring) with the label Preparing the Friday ride. The '
      + 'Friday ride card is the block webcam-grid, with a line saying '
      + 'the camera is only used when the visitor presses the button.',
      ['1B2225', 'EEE9DF', 'D9822B']),
    blocks: ['shader-extra', 'site-utils', 'scene-variables',
      'ui-motion-piece', 'webcam-grid'], pictures: 1 },
  stage: { standIn: ME('falaj-glass', 'Falaj Glass'),
    intake: intake('Falaj Glass', 'Ras Al Khaimah, Al Hamra',
      'A glassblowing studio in Ras Al Khaimah that makes lamps, vases '
      + 'and tableware and teaches weekend classes.',
      'Sell the lamp collection and fill weekend classes.'),
    concept: concept('Glass in motion', 'Glass is a liquid that holds '
      + 'still.', 'Use the order\'s picture of the lamp in every block '
      + 'below, each once: the block blur-lens-effects (effect bokeh-'
      + 'blur) in the hero; the block distort-effects (effect distort-'
      + 'liquify) in the lamps section; the block distort-feedback in '
      + 'the classes band; the block sdf-solid (shape gem, material '
      + 'glass) beside the story; the block layer-stack with the '
      + 'picture as its one layer in the footer band. Each mount holds '
      + 'the <img> of the lamp picture as its fallback.',
      ['16201F', 'F1EEE6', '3E9C8F']),
    blocks: ['blur-lens-effects', 'distort-effects', 'distort-feedback',
      'sdf-solid', 'layer-stack'], pictures: 1 },
  hero: { standIn: ME('sidr-salon', 'Sidr Salon'),
    intake: intake('Sidr Salon', 'Abu Dhabi, Al Maryah',
      'A hair salon on Al Maryah Island that colours, cuts and treats '
      + 'hair and sells its own care range.',
      'Book colour appointments and sell the care range.'),
    concept: concept('Hair, in light', 'Colour is light on strands.',
      'Place these blocks, each once. The hero is the block strands-'
      + 'hair behind the headline. The colour section is the block '
      + 'post-grade (bloom on). The treatment section is the block '
      + 'atmos-hero (fog on, rays on). The booking band is the block '
      + 'portal-scene (mode pass) with a short line of words.',
      ['231C1E', 'F6EFEA', 'B3567A']),
    blocks: ['strands-hair', 'post-grade', 'atmos-hero', 'portal-scene'],
    pictures: 1, models: ['box'] },
  media: { standIn: ME('zaffran-market', 'Zaffran Market'),
    intake: intake('Zaffran Market', 'Dubai, Deira',
      'A spice merchant in Deira that sells saffron, spice blends and '
      + 'gift tins online and in the souq.',
      'Sell gift tins and fill spice tasting evenings.'),
    concept: concept('Saffron, unfolded', 'Saffron is picked by hand.',
      'Use the order\'s own files, each block once. In the tin section '
      + 'place the block clip-scrub with the order\'s clip model (mode '
      + 'pass). In the gift section place the block shatter-shards '
      + 'with the order\'s fractured model (mode pass). In the story '
      + 'section place the block alpha-loop with the order\'s loop '
      + '(webm) and its poster.', ['2A1A12', 'F4E9DA', 'C0392B']),
    blocks: ['clip-scrub', 'shatter-shards', 'alpha-loop'], pictures: 1,
    models: ['clip', 'shatter'], clips: true },
  ktx2: { standIn: ME('zaffran-market', 'Zaffran Market'),
    intake: intake('Zaffran Market', 'Dubai, Deira',
      'A spice merchant in Deira that sells saffron and gift tins.',
      'Sell gift tins.'),
    concept: concept('The tin, turned', 'The tin is shown in the round.',
      'Place the block ktx2-model once, with the order\'s model as its '
      + 'url and the same file as its fallbackUrl.',
      ['2A1A12', 'F4E9DA', 'C0392B']),
    blocks: ['ktx2-model'], pictures: 1, models: ['meshopt'] },
  badge: { standIn: ME('al-ward-events', 'Al Ward Events'),
    intake: intake('Al Ward Events', 'Dubai, Business Bay',
      'A small events team in Business Bay that runs conferences and '
      + 'private dinners across the emirates.',
      'Book event days and introduce the team.'),
    concept: concept('The team, hanging', 'Every host wears a badge.',
      'Place these blocks, each once. The team lead\'s badge is the '
      + 'block lanyard: its first three lines are the name, the role '
      + 'and the company, and the mount has a min-height of 480px. The '
      + 'event timeline is the block path-scrub: the mount\'s children '
      + 'are the milestones, top to bottom, and the page draws no SVG '
      + 'of its own.',
      ['1F2A2E', 'F1ECE2', 'B8892E']),
    blocks: ['lanyard', 'path-scrub'], pictures: 1 },
  depth: { standIn: ME('majlis-lamps', 'Majlis Lamps'),
    intake: intake('Majlis Lamps', 'Dubai, Al Serkal Avenue',
      'A lighting studio on Al Serkal Avenue that makes brass and glass '
      + 'lamps for homes and cafes.',
      'Sell the lamp collection and book home lighting visits.'),
    concept: concept('Light, moved', 'A lamp is judged by the light it '
      + 'throws.', 'Place the block depth-relight once, in the hero, '
      + 'holding the order\'s picture of the brass lamp as its <img> '
      + '(heightScale 0.08, strength 0.03). It gives the photo a soft '
      + 'point light that follows the pointer and a small depth shift. '
      + 'Behind it the <img> stays as the fallback.',
      ['1E1A16', 'F4EEE4', 'C2862F']),
    blocks: ['depth-relight'], pictures: 1 },
};

// The two live orders of tools/social-design-live.mjs: made-up UAE
// clients (no real business, figures or person), each asking in a
// client's own words for the looks a designed post can have. The
// results of earlier ads are a labelled fixture (no ad account was
// touched, LEDGER 4uo).
const row = (i, impressions, clicks, conversions, traits,
  frequency = 1.4) => ({ adId: `fx-${i}`, network: 'meta',
    variantId: null, currency: 'AED', spend: 120, impressions, clicks,
    conversions, frequency, traits });

// the proof's pictures are drawn in code, so the brief says so and the
// writer describes what is there (4tr: no photograph is made here)
const ART = (look) => 'The pictures for this order are our own '
  + `colour-field artwork, one smooth diagonal gradient ${look}, nothing `
  + 'else on it, not a photograph: describe each picture as exactly that, '
  + 'never as a real place or person.';

export const liveOrders = {
  a: { client: 'souq-keepsakes', count: 5, art: ['#e8b04a', '#7a3b1d'],
  brand: { name: 'Souq Keepsakes', handle: '@souqkeepsakes.ae', colours: {
    ground: '#fbf4e8', ink: '#2a1b12', accent: '#a8431a' } },
  brief: { languages: ['en'], business: 'Souq Keepsakes',
    sector: 'gift and stationery shop, Al Karama, Dubai',
    goals: 'Five Instagram posts over the next two weeks for our winter '
      + 'gifting range of hand-bound journals, brass bookmarks and tea '
      + 'tins. We want the posts to look designed, not just a photo with '
      + 'a caption: a keepsake photo-card on warm paper for the journals; '
      + 'one post that tests two headlines against two buttons; one '
      + 'meme-style caption post; one post that also works as a '
      + 'landscape picture for LinkedIn; a little hand-drawn doodle over '
      + 'one picture; and a looping animated post for Friday. Use what '
      + 'our earlier ads taught us. '
      + ART('from warm ochre to deep terracotta')
      + ' Our Instagram handle is @souqkeepsakes.ae.',
    tone: 'warm, local, a little playful' },
  performance: [
    row(1, 9200, 410, 22, { hook: 'proof', cta: 'visit', family: 'hearth' }),
    row(2, 8800, 300, 15, { hook: 'offer', cta: 'visit', family: 'poster' }),
    row(3, 7400, 330, 19, { hook: 'proof', cta: 'order', family: 'poster' }),
    row(4, 6900, 190, 7, { hook: 'offer', cta: 'order', family: 'hearth' }),
    row(5, 5200, 240, 11, { hook: 'proof', cta: 'visit', family: 'poster' }),
    row(6, 640, 30, 1, { hook: 'offer', cta: 'order', family: 'poster' }),
    row(7, 8100, 170, 6, { hook: 'offer', cta: 'visit', family: 'hearth' },
      3.6)] },
  c: { client: 'souq-keepsakes', count: 2, art: ['#e8b04a', '#7a3b1d'],
  brand: { name: 'Souq Keepsakes', handle: '@souqkeepsakes.ae', colours: {
    ground: '#fbf4e8', ink: '#2a1b12', accent: '#a8431a' } },
  brief: { languages: ['en'], business: 'Souq Keepsakes',
    sector: 'gift and stationery shop, Al Karama, Dubai',
    goals: 'Two Instagram posts for our brass bookmarks and tea tins. '
      + 'On the first post we want a halftone print look on the picture '
      + 'itself, before the words go over it. On the second we want a '
      + 'little hand-drawn doodle over the finished post: a circle on '
      + 'the right and a scribble underline below the headline. '
      + ART('from warm ochre to deep terracotta')
      + ' The studio applies the print look over that artwork, so the '
      + 'finished first post shows print dots, in whatever colours the '
      + 'look gives, not a smooth gradient: that is what we asked for. '
      + 'Our Instagram handle is @souqkeepsakes.ae.',
    tone: 'warm, local, a little playful' },
  performance: [] },
  b: { client: 'marina-nest', count: 2, art: ['#9ec3d9', '#274b63'],
  brand: { name: 'Marina Nest Properties', handle: 'marinanest.example',
    colours: { ground: '#f2f5f7', ink: '#16232e', accent: '#1b5e8c' } },
  brief: { languages: ['en'], business: 'Marina Nest Properties',
    sector: 'property agency, Dubai Marina',
    goals: 'Two Instagram posts, each for one listing the agency holds: '
      + 'a two-bedroom flat in Dubai Marina for sale and a one-bedroom '
      + 'to rent. Each is a property strip: the price, the facts '
      + '(bedrooms, bathrooms, size, parking) as an icon row, and a '
      + 'phone and web footer. The listing details are: sale flat 2 beds, '
      + '2 baths, 1,150 sq ft, 1 parking, AED 1,950,000; rent flat 1 bed, '
      + '1 bath, 780 sq ft, 1 parking, AED 98,000 a year. Phone '
      + '+971 4 000 0000, web marinanest.example. '
      + ART('from pale sea-blue to deep marine blue'),
    tone: 'clear, trustworthy, plain' },
  performance: [] },
};

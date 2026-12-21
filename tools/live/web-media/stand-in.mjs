// The stand-in business of the media live proof: a fictional UAE oud
// and incense house, Dar Al Oud, Dubai. Nothing here is a client's.
export const STAND_IN = { client: 'stand-in-dar-oud', name: 'Dar Al Oud',
  origin: 'https://dar-al-oud.example' };

export const INTAKE = { brief: { businessName: 'Dar Al Oud',
  city: 'Dubai, Deira', summary: 'A small oud and incense house in Deira, '
    + 'Dubai. It blends bakhoor by hand and sells burners and blends '
    + 'online and in the shop.',
  goal: 'Sell the gift set and book private blending evenings.',
  audience: 'Gift buyers and home hosts in Dubai and Abu Dhabi.',
  tone: 'Warm, quiet and exact. Craft-led, never loud.',
  languages: 'English page; an Arabic page is a second file.' },
deliverables: { list: ['One English landing page that shows the name '
  + 'Dar Al Oud in its header, a hero, three sections and a footer.'] },
transcript: 'Owner: we blend bakhoor by hand in Deira. We want people to '
  + 'buy the gift set and book a blending evening. The name on the page '
  + 'is Dar Al Oud.' };

export const CONCEPT = { id: 'c1', name: 'The burner, open',
  centralIdea: 'Show the burner and the blend, part by part.',
  palette: ['1B1613', 'EFE6D8', 'B9863F'], layout: ['header with the '
    + 'wordmark Dar Al Oud', 'hero', 'the burner', 'the app', 'the house'],
  heroTreatment: 'Use the order\'s own files, placed as blocks: in the '
    + 'burner section place the block explode-product with the order\'s '
    + 'burner model (its parts slide apart as the page scrolls); in the '
    + 'app section place the block screen-device with the order\'s phone '
    + 'model, its screen clip and the picture as poster (mesh name '
    + 'Screen); in the house section place the block hls-film with the '
    + 'order\'s film folder. Each block holds its real text as the '
    + 'fallback, and no block is placed twice.',
  lookAndFeel: 'Deep brown, paper tones, one brass accent; quiet motion, '
    + 'large type.' };

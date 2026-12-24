// What each example picture shows. The businesses are invented.
const PHOTO = 'A real photograph, as a commercial photographer in Dubai '
  + 'would shoot it for this business: true materials, natural light, '
  + 'slight imperfection. No text, letters, logos or watermark. No faces.';
const p = (name, ratio, scene) => ({ name, ratio,
  brief: `${scene}\n\n${PHOTO}\nAspect ratio ${ratio}.` });

export const PICTURES = [
  p('loom-table', '4:5', 'Loomwood Interiors, a furniture maker in Dubai: '
    + 'its solid walnut dining table set in a bright apartment, late '
    + 'afternoon sun, linen and a ceramic bowl of dates.'),
  p('loom-hands', '4:5', 'Loomwood workshop: a maker\'s hands sanding the '
    + 'edge of an oak tabletop, fine dust in window light.'),
  p('loom-chair', '9:16', 'A sculpted boucle lounge chair with a walnut '
    + 'frame beside a tall window, palm frond shadows on a limewash wall.'),
  p('loom-shelves', '4:5', 'Fitted walnut wall shelving with books and '
    + 'stoneware in a calm living room with a low sand-coloured sofa.'),
  p('loom-workshop', '9:16', 'A furniture workshop: stacked timber boards '
    + 'and a half-built chair frame on a bench, shafts of morning light.'),
  p('loom-showroom', '16:9', 'A wide view of a furniture showroom: oak '
    + 'sideboard, two chairs and a round table on a pale stone floor, '
    + 'generous empty wall on the left third.'),
  p('loom-bedroom', '4:5', 'A low oak platform bed with rumpled linen in a '
    + 'quiet bedroom, sheer curtain, soft morning light.'),
  p('loom-joint', '1:1', 'Close detail of a hand-cut wooden joint in walnut '
    + 'and ash, shallow depth of field.'),
  p('dev-houses', '4:5', 'A new row of contemporary sand-coloured '
    + 'townhouses in the UAE with young ghaf trees, golden hour.'),
  p('dev-kitchen', '9:16', 'The show-home kitchen of a new Dubai '
    + 'townhouse: oak and stone island, open glass door to a small garden.'),
  p('dev-park', '16:9', 'A landscaped community park between low new homes '
    + 'in the UAE, shaded walkway, evening light, wide sky.'),
  p('club-padel', '4:5', 'A padel court at a Dubai sports club at dusk, '
    + 'floodlights on, a racket and ball in the foreground, no people.'),
  p('club-pool', '9:16', 'A swimmer seen from above doing front crawl in '
    + 'an outdoor lap pool in the UAE, face in the water.'),
  p('club-terrace', '16:9', 'The terrace of a sports club overlooking '
    + 'courts and palms at sunset, empty chairs and towels.'),
];

// A gallery in the round: cards in a row turn toward the visitor as each
// reaches the middle. Scrolls sideways by touch, wheel or arrow keys.
import { design, esc, items, shot, told } from './a-kit.mjs';

export default design({
  id: 'coverflow', kind: 'tiles', pictured: true,
  when: 'four or more works, rooms, dishes or services to browse one by one',
  not: 'the visitor must see them all at once, or there are fewer than four',
  min: 4,
  body: (d, p) => `<div class="bk-flow" tabindex="0" role="region" `
    + `aria-label="${esc(d.title)}">\n${items(d.tiles, (t, i) => `${
      shot(p, i)}${told(t.name, t.say)}`, 'bk-reel')}\n</div>`,
});

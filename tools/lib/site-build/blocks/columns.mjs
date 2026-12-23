// A gallery in three columns that drift at different speeds, so the wall
// of work seems to have depth.
import { design, shot, told } from './a-kit.mjs';

export default design({
  id: 'columns', kind: 'tiles', pictured: true,
  when: 'six or more pieces of work, products or places make a wall',
  not: 'there are fewer than six, or the order matters',
  min: 6,
  body: (d, p) => '<div class="bk-wall3">\n' + [0, 1, 2].map((c) => `<ul `
    + `class="bk-col bk-col${c}">\n${d.tiles.map((t, i) => [t, i])
      .filter(([, i]) => i % 3 === c).map(([t, i]) => `<li>\n${shot(p, i)}${
        told(t.name, t.say)}\n</li>`).join('\n')}\n</ul>`).join('\n')
    + '\n</div>',
});

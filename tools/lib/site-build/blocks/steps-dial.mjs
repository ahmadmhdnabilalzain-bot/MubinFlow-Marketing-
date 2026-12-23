// A process as a dial: the step numbers stand round a wheel that turns as
// the visitor reads down the list beside it.
import { esc, worded } from './kit-b.mjs';

export default worded({
  id: 'steps-dial',
  shape: 'pairs',
  min: 3,
  max: 8,
  when: 'ordered steps that come round again, such as a weekly or seasonal '
    + 'routine',
  not: 'a one-off process with an end, or more than eight steps',
  html(d) {
    const turn = 360 / d.items.length;
    return `<div class="bk-clock">\n<div class="bk-face" aria-hidden="true">`
      + `\n<div class="bk-wheel">\n${d.items.map((x, i) => `<b style="--a:${
        (i * turn).toFixed(1)}deg">${i + 1}</b>`).join('\n')}\n</div>\n`
      + `<i></i>\n</div>\n<ol>\n${d.items.map((x, i) => `<li>\n<h3><span>${
        i + 1}</span> ${esc(x.name)}</h3>\n<p>${esc(x.say)}</p>\n</li>`)
        .join('\n')}\n</ol>\n</div>`;
  },
});

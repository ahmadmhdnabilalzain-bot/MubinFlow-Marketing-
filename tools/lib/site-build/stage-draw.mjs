// Separate parts joining into one system, drawn in the site's own
// colours. No words: the drawing is decoration and is hidden from
// assistive technology.
const slab = (y, i) => `<g class="st-part st-part-${i + 1}">`
  + `<path class="st-top" d="M300 ${y} 530 ${y + 62} 300 ${y + 124} 70 ${
    y + 62}Z"/>`
  + `<path class="st-side" d="M70 ${y + 62} 300 ${y + 124}V${y + 148}L70 ${
    y + 86}Z"/>`
  + `<path class="st-face" d="M530 ${y + 62} 300 ${y + 124}V${y + 148}L530 ${
    y + 86}Z"/></g>`;

export const joining = () => `<svg class="st-draw" viewBox="0 0 600 460" `
  + 'aria-hidden="true" focusable="false">\n'
  + [250, 180, 110, 40].map((y, i) => slab(y, i)).join('\n')
  + '\n<path class="st-thread" d="M300 30V420"/>\n</svg>';

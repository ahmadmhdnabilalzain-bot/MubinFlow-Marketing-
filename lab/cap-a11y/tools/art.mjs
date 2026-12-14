// Self-made demo artwork as SVG strings (CC0). Grain comes from an
// feTurbulence layer so the files compress like real imagery, not like
// flat vectors.
const grain = (id, amount) => `
  <filter id="${id}" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2"
      seed="7" result="n"/>
    <feColorMatrix in="n" type="matrix"
      values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 ${amount} 0"/>
  </filter>`;

const wrap = (body) => `<svg xmlns="http://www.w3.org/2000/svg"
  viewBox="0 0 1200 900" width="1200" height="900">${body}
  <rect width="1200" height="900" filter="url(#g)"/></svg>`;

export const ART = {
  'work-a': wrap(`${grain('g', 0.5)}
    <rect width="1200" height="900" fill="#f1e8d6"/>
    <circle cx="300" cy="640" r="520" fill="#176b78"/>
    <circle cx="300" cy="640" r="400" fill="#f1e8d6"/>
    <circle cx="300" cy="640" r="290" fill="#c8693a"/>
    <circle cx="300" cy="640" r="180" fill="#0f2a31"/>
    <path d="M620 900 A520 520 0 0 1 1200 380 L1200 900Z" fill="#d6a85a"/>
    <path d="M740 900 A400 400 0 0 1 1200 500 L1200 900Z" fill="#176b78"/>`),
  'work-b': wrap(`${grain('g', 0.45)}
    <rect width="1200" height="900" fill="#e4d3b0"/>
    ${[420, 340, 260, 180, 100].map((r, i) => `<circle cx="600" cy="450"
      r="${r}" fill="none" stroke="${['#0f2a31', '#176b78', '#c8693a',
      '#0f2a31', '#176b78'][i]}" stroke-width="${28 - i * 3}"/>`).join('')}
    <circle cx="850" cy="260" r="46" fill="#e0902c"/>`),
  'work-c': wrap(`${grain('g', 0.55)}
    <rect width="1200" height="900" fill="#0f2a31"/>
    ${Array.from({ length: 9 }, (_, i) => `<polygon points="${i * 150 - 300},
      900 ${i * 150 - 150},900 ${i * 150 + 450},0 ${i * 150 + 300},0"
      fill="${['#176b78', '#e4d3b0', '#a8472a'][i % 3]}"
      opacity="${i % 2 ? 0.9 : 0.75}"/>`).join('')}
    <rect x="80" y="80" width="260" height="260" fill="none"
      stroke="#f1e8d6" stroke-width="10"/>`),
};

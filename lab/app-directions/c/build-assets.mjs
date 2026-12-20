// Writes the lattice tiles (abstract eight-point star chain) as SVG.
import fs from 'node:fs';

const tile = (stroke, op) => `<svg xmlns="http://www.w3.org/2000/svg" \
width="96" height="96" viewBox="0 0 96 96" fill="none" stroke="${stroke}" \
stroke-opacity="${op}" stroke-width="1">
<rect x="24" y="24" width="48" height="48"/>
<path d="M48 14 82 48 48 82 14 48Z"/>
<circle cx="48" cy="48" r="9"/>
<path d="M48 0V14M48 82V96M0 48H14M82 48H96"/>
<path d="M0 6 6 0M90 0 96 6M0 90 6 96M96 90 90 96"/>
</svg>`;

fs.writeFileSync('img/lattice-sand.svg', tile('#7A6740', 0.2));
fs.writeFileSync('img/lattice-ink.svg', tile('#C9922F', 0.2));
console.log('ok');

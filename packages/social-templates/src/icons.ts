// Small line icons, one stroke weight, drawn on a 24 grid.
const wrap = (d: string, c = "ic") => `<svg class="${c}" viewBox="0 0 24 24" `
  + `fill="none" stroke="currentColor" stroke-width="2" `
  + `stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;

export const ICONS: Record<string, string> = {
  arrow: wrap('<path d="M5 12h14M13 6l6 6-6 6"/>', "ic dir"),
  swipe: wrap('<path d="M9 5l7 7-7 7"/><path d="M4 5l7 7-7 7" '
    + 'opacity=".45"/>', "ic dir"),
  heart: wrap('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 '
    + '10c0 5.600-7 10-7 10z"/>'),
  save: wrap('<path d="M6 4h12v16l-6-4-6 4z"/>'),
  send: wrap('<path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/>'),
  check: wrap('<path d="M5 12.500l4.500 4.500L19 7"/>'),
  pin: wrap('<path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z"/>'
    + '<circle cx="12" cy="10" r="2.500"/>'),
  star: wrap('<path d="M12 3l2.8 5.8 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 '
    + '20.3l1.1-6.2L3 9.7l6.2-.9z"/>'),
  plus: wrap('<path d="M12 5v14M5 12h14"/>'),
  phone: wrap('<path d="M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4'
    + 'a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>'),
  bed: wrap('<path d="M3 18V7M3 14h18v4M21 18v-6a3 3 0 0 0-3-3h-7v5"/>'
    + '<circle cx="7" cy="11" r="1.600"/>'),
  bath: wrap('<path d="M4 12h16v3a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM6 12V6'
    + 'a2 2 0 0 1 3.500-1.300M7 19l-1 2M17 19l1 2"/>'),
  area: wrap('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
  car: wrap('<path d="M5 16v-4l2-5h10l2 5v4M3 16h18M7 16v2M17 16v2"/>'
    + '<circle cx="8" cy="13" r=".8"/><circle cx="16" cy="13" r=".8"/>'),
  key: wrap('<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3'
    + 'M14 9l2 2"/>'),
  clock: wrap('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  tag: wrap('<path d="M3 12V4h8l10 10-8 8z"/><circle cx="8" cy="8" '
    + 'r="1.400"/>'),
  web: wrap('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 '
    + '14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'),
};

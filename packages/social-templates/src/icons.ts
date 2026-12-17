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
};

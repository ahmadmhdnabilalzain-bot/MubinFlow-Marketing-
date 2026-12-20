// Hairline icons: one family, 1.1 px stroke, 16 to 24 px only.
const P = {
  home: [
    'M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z'],
  orders: [
    'M12 3l9 5-9 5-9-5z M3 13l9 5 9-5 M3 17.5l9 5 9-5'],
  msg: [
    'M4 5h16v11H9l-5 4z'],
  help: [
    'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z',
    'M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7 M12 17v.5'],
  arrow: [
    'M5 12h14 M13 6l6 6-6 6'],
  back: [
    'M19 12H5 M11 6l-6 6 6 6'],
  check: [
    'M5 12.5l4.5 4.5L19 7.5'],
  close: [
    'M6 6l12 12 M18 6L6 18'],
  lock: [
    'M6 11h12v9H6z M8 11V8a4 4 0 0 1 8 0v3'],
  star: [
    'M12 3l2.5 6 6.5.5-5 4.3 1.6 6.4L12 17l-5.6 3.2L8 13.8 3 9.5 9.5 9z'],
  pen: [
    'M4 20l1-5L16 4l4 4L9 19z M14 6l4 4'],
  eye: [
    'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z',
    'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
  download: [
    'M12 4v11 M7 11l5 5 5-5 M5 20h14'],
  file: [
    'M6 3h8l4 4v14H6z M14 3v4h4 M9 13h6 M9 17h6'],
  alert: [
    'M12 4l9 16H3z M12 10v4 M12 17v.5'],
  offline: [
    'M3 3l18 18 M8.5 8.5A10 10 0 0 0 3 11 M16 11a10 10 0 0 0-3-1.8',
    'M8.5 15a5 5 0 0 1 4-1.6 M12 19v.5'],
  refresh: [
    'M20 12a8 8 0 1 1-2.4-5.7 M20 4v5h-5'],
  globe: [
    'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M3 12h18 M12 3c3 3 3 15 0 18',
    'M12 3c-3 3-3 15 0 18'],
  clip: [
    '',
    'M20 11l-8 8a5 5 0 0 1-7-7l8-8a3.5 3.5 0 0 1 5 5l-8 8a2 2 0 0 1-3-3l7-7'],
  send: [
    'M4 12l16-8-6 16-3-7z'],
  chevron: [
    'M9 6l6 6-6 6'],
  plus: [
    'M12 5v14 M5 12h14'],
  calendar: [
    'M4 6h16v14H4z M4 10h16 M8 3v4 M16 3v4'],
  shield: [
    'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z'],
  card: [
    'M3 6h18v12H3z M3 10h18 M7 15h4'],
  search: [
    'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z M16 16l5 5'],
  quote: [
    'M5 17c0-4 1-7 4-9 M13 17c0-4 1-7 4-9 M5 17h4v-4 M13 17h4v-4'],
  frame: [
    'M4 4h16v16H4z M4 9h16 M9 9v11'],
  chat: [
    'M4 6h16v10H10l-4 4v-4H4z'],
  code: [
    'M9 7l-5 5 5 5 M15 7l5 5-5 5 M13.5 5l-3 14'],
  list: [
    'M8 6h12 M8 12h12 M8 18h12 M4 6h.5 M4 12h.5 M4 18h.5'],
  user: [
    'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21c0-4 3.5-6 8-6s8 2 8 6'],
};

export function icon(n, cls = '', size = 18) {
  const d = (P[n] || P.chevron).join(' ');
  return `<svg class="ico ${cls}" viewBox="0 0 24 24" width="${size}" `
    + `height="${size}" aria-hidden="true"><path d="${d}"/></svg>`;
}
export const has = (n) => n in P;

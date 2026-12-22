// The client's own accounts in the footer: only those filed on the order
// (`socialLinks`, the client intake's shape). No address is written here
// and none is guessed.
import { esc } from './html.mjs';
import { ICONS } from './social-icons.mjs';

const NAMES = { linkedin: 'LinkedIn', instagram: 'Instagram',
  tiktok: 'TikTok', youtube: 'YouTube', facebook: 'Facebook', x: 'X',
  threads: 'Threads', snapchat: 'Snapchat' };

// the mark is what shows; the platform's name is what is read out
const icon = ([width, d]) => `<svg viewBox="0 0 ${width} 512" width="22" `
  + `height="22" fill="currentColor" aria-hidden="true"><path d="${d}"/></svg>`;

/** A list of icon links, or '' when the order files none. */
export function socialRow(links) {
  const own = (Array.isArray(links) ? links : []).filter((l) =>
    NAMES[l?.platform] && /^https:\/\//.test(l.url ?? ''));
  return own.length ? `<ul class="social">${own.map((l) => `<li><a href="${
    esc(l.url)}" rel="me noopener" lang="en" aria-label="${
    NAMES[l.platform]}">${icon(ICONS[l.platform])}</a></li>`).join('')
  }</ul>` : '';
}

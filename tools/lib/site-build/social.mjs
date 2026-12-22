// The client's own accounts in the footer: only those filed on the order
// (`socialLinks`, the client intake's shape). No address is written here
// and none is guessed.
import { esc } from './html.mjs';

const NAMES = { linkedin: 'LinkedIn', instagram: 'Instagram',
  tiktok: 'TikTok', youtube: 'YouTube', facebook: 'Facebook', x: 'X',
  threads: 'Threads', snapchat: 'Snapchat' };

/** A list of links, or '' when the order files none. */
export function socialRow(links) {
  const own = (Array.isArray(links) ? links : []).filter((l) =>
    NAMES[l?.platform] && /^https:\/\//.test(l.url ?? ''));
  return own.length ? `<ul class="social">${own.map((l) => `<li><a href="${
    esc(l.url)}" rel="me noopener" lang="en"><bdi>${NAMES[l.platform]
  }</bdi></a></li>`).join('')}</ul>` : '';
}

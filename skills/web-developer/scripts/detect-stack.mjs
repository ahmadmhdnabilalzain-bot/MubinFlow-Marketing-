// Detects which web libraries a page uses, from what a probe saw:
// script URLs, script text and window globals. Pure, so it is tested
// offline. Each rule says where its evidence may come from.
// A hit in minified text shows the library is in the file, not that
// every path runs. A rule may carry a second pattern that must also
// match the same text, to cut false hits.

const RULES = [
  ['three', 'url', /three(\.module|\.min)?\.js|\/three@/i],
  ['three', 'text', /WebGLRenderer/, /BufferGeometry/],
  ['three', 'global', /^THREE$/],
  ['webgpu', 'text', /navigator\.gpu|WebGPURenderer/],
  ['r3f', 'text', /react-three-fiber|__r3f|@react-three\/fiber/],
  ['drei', 'text', /@react-three\/drei/],
  ['postprocessing', 'text', /EffectComposer|EffectPass|RenderPass/],
  ['draco', 'text', /draco_decoder|DRACOLoader/],
  ['draco', 'url', /draco/i],
  ['ktx2', 'text', /KTX2Loader|basis_transcoder/],
  ['ktx2', 'url', /basis_transcoder|\.ktx2/i],
  ['meshopt', 'text', /meshopt_decoder|MeshoptDecoder/],
  ['babylon', 'url', /babylon(\.max)?(\.min)?\.js|@babylonjs/i],
  ['playcanvas', 'url', /playcanvas/i],
  ['spline', 'url', /splinetool|spline\.design/i],
  ['pixi', 'text', /PIXI\.|pixi\.js/],
  ['ogl', 'url', /\/ogl[@./-]/i],
  ['gsap', 'text', /gsap\.com|GreenSock|ScrollTrigger/],
  ['gsap', 'global', /^gsap$/],
  ['scrolltrigger', 'text', /ScrollTrigger/],
  ['lenis', 'text', /\blenis\b|\bLenis\b/],
  ['lenis', 'global', /^Lenis$/],
  ['locomotive', 'text', /locomotive-scroll|LocomotiveScroll/],
  ['barba', 'text', /barba\.js|@barba\/core/],
  ['swup', 'text', /swup/i],
  ['view-transitions', 'text', /startViewTransition/],
  ['scroll-timeline', 'text', /animation-timeline|ScrollTimeline/],
  ['framer-motion', 'text', /framer-motion|framerusercontent/],
  ['motion', 'text', /motion\.dev|from\s*"motion"/],
  ['theatre', 'text', /@theatre\/core|theatre\.js/i],
  ['rive', 'url', /rive\.(riv|wasm)|rive-canvas/i],
  ['rive', 'text', /@rive-app|rive-canvas/],
  ['lottie', 'text', /lottie|bodymovin/i],
  ['splitting', 'text', /SplitText|SplitType|Splitting/],
  ['howler', 'text', /Howler|howler\.js/],
  ['webaudio', 'text', /AudioContext/],
  ['physics', 'text', /@dimforge\/rapier|rapier3d|cannon-es|ammo\.js/i],
  ['next', 'url', /\/_next\//],
  ['nuxt', 'url', /\/_nuxt\//],
  ['astro', 'url', /\/_astro\//],
  ['webflow', 'url', /webflow\.(com|io)|website-files\.com/i],
  ['framer-site', 'url', /framerusercontent\.com|framer\.com\/m\//i],
  ['wordpress', 'url', /wp-content|wp-includes/],
  ['shopify', 'url', /cdn\.shopify\.com/],
  ['hls', 'text', /hls\.js|Hls\.isSupported/],
  ['swiper', 'text', /swiper/i],
];

const clip = (s) => String(s).slice(0, 80);

export function detectStack({ urls = [], texts = [], globals = [] } = {}) {
  const found = new Map();
  const add = (id, how, ev) => {
    if (!found.has(id)) found.set(id, { id, how: new Set(), ev: clip(ev) });
    found.get(id).how.add(how);
  };
  for (const [id, kind, re, and] of RULES) {
    if (kind === 'url') {
      for (const u of urls) if (re.test(u)) { add(id, 'url', u); break; }
    } else if (kind === 'text') {
      for (const t of texts) {
        if (re.test(t) && (!and || and.test(t))) {
          add(id, 'text', re.source); break;
        }
      }
    } else {
      for (const g of globals) if (re.test(g)) { add(id, 'global', g); break; }
    }
  }
  return [...found.values()]
    .map((f) => ({ id: f.id, how: [...f.how].sort(), ev: f.ev }))
    .sort((a, b) => a.id.localeCompare(b.id));
}

export const ruleIds = () => [...new Set(RULES.map((r) => r[0]))];

export function summarise(list) {
  return list.map((f) => `${f.id}(${f.how.join('+')})`).join(', ');
}

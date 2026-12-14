import Lenis from 'lenis';

// Page chrome shared by every demo: smooth scroll (Lenis), scroll
// state for shader uniforms, entrance choreography, magnetic buttons,
// reveal-on-scroll. Only transform, opacity and clip-path animate.
const Q = new URLSearchParams(location.search);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initChrome() {
  const st = { y: 0, p: 0, v: 0, smooth: 0, vel: 0 };
  const max = () => Math.max(1, document.documentElement.scrollHeight
    - innerHeight);
  const read = (y) => {
    st.v = y - st.y; st.y = y;
    st.p = Q.has('s') ? parseFloat(Q.get('s')) : Math.min(1, y / max());
  };
  if (reduce) {
    addEventListener('scroll', () => read(scrollY), { passive: true });
  }
  else new Lenis({ autoRaf: true }).on('scroll', (l) => read(l.scroll));
  if (Q.has('s')) st.p = parseFloat(Q.get('s'));
  document.documentElement.classList.add('chrome');
  requestAnimationFrame(() => document.body.classList.add('in'));
  document.querySelectorAll('.cta').forEach(magnetic);
  reveal();
  return st;
}

// Eased copy of the scroll state, call once per frame.
export function ease(st, dt) {
  const k = 1 - Math.exp(-dt * 5);
  st.smooth += (st.p - st.smooth) * k;
  st.vel += (st.v - st.vel) * k;
  st.v *= 0.8;
  return st;
}

function magnetic(el) {
  if (reduce || matchMedia('(pointer: coarse)').matches) return;
  el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    el.style.transform = `translate(${dx * 0.22}px, ${dy * 0.3}px)`;
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  });
  el.addEventListener('pointerleave', () => { el.style.transform = ''; });
}

function reveal() {
  const seen = (es) => es.forEach((e) => {
    if (e.isIntersecting) e.target.classList.add('seen');
  });
  const io = new IntersectionObserver(seen, { threshold: 0.35 });
  document.querySelectorAll('.beat').forEach((b) => io.observe(b));
}

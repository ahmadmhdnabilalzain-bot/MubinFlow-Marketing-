import { useEffect, useRef } from 'react';
import { COPY } from './copy.js';
import { lang, freeze } from './params.js';
import { magnet } from './magnet.js';

const delay = (s) => ({
  animationDelay: `${s - (freeze ?? 0)}s`,
  animationPlayState: freeze !== null ? 'paused' : 'running',
});

function Link({ children, href = '#', cta }) {
  const ref = useRef();
  useEffect(() => magnet(ref.current,
    { radius: cta ? 150 : 110, pull: cta ? 0.4 : 0.3, max: cta ? 16 : 12 }),
  []);
  return (
    <a ref={ref} href={href} className={cta ? 'link cta' : 'link'}>
      <span className="label">{children}</span>
      {cta && (
        <svg className="arrow" viewBox="0 0 24 12" aria-hidden="true">
          <path d="M0 6h22M17 1l5 5-5 5" />
        </svg>
      )}
    </a>
  );
}

export default function Nav() {
  const c = COPY[lang];
  return (
    <header className="nav appear" style={delay(1.15)}>
      <a className="mark" href="#">{c.brand}</a>
      <nav className="links">
        {c.links.map((l) => <Link key={l}>{l}</Link>)}
      </nav>
      <Link cta>{c.cta}</Link>
    </header>
  );
}

import { ROUTES } from '../../shared/routes.js';
import TransitionLink from './TransitionLink';

const home = ROUTES[0];
export const metadata = { title: home.title };

export default function Home() {
  return (
    <>
      <p className="kicker fade">{home.no} / {home.label}</p>
      <h1 data-split>{home.h1}</h1>
      <p className="lede fade">{home.lede}</p>
      <TransitionLink className="more fade" href="/work">
        <span>See the work</span>
        <i className="arrow" aria-hidden="true">→</i>
      </TransitionLink>
    </>
  );
}

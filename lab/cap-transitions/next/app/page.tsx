import { ROUTES } from '../../shared/routes.js';
import TransitionLink from './TransitionLink';

const [home, work] = ROUTES;
export const metadata = { title: home.title };

export default function Home() {
  return (
    <>
      <h1>{home.h1}</h1>
      <p className="lede">{home.lede}</p>
      <TransitionLink className="card" href="/work">
        <div className="thumb" style={{ ['--c0' as string]: work.palette[0],
          ['--c1' as string]: work.palette[1] }} />
        <h2>Featured: Souq Notes</h2><span>Open the work page</span>
      </TransitionLink>
    </>
  );
}

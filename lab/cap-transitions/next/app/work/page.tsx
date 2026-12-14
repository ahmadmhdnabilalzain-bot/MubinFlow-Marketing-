import { ROUTES } from '../../../shared/routes.js';

const work = ROUTES[1];
export const metadata = { title: work.title };
const CARDS = [
  ['Gulf Lines', 'Brand film', 0],
  ['Souq Notes', 'Product site', 1],
  ['Majlis Audio', 'Sound identity', 2],
] as const;
const vars = (i: number) => ({ ['--c0' as string]: ROUTES[i].palette[0],
  ['--c1' as string]: ROUTES[i].palette[1] });

export default function Work() {
  return (
    <>
      <div className="thumb banner" style={vars(1)} />
      <h1>{work.h1}</h1>
      <p className="lede">{work.lede}</p>
      <div className="grid">
        {CARDS.map(([t, k, i]) => (
          <div className="card" key={t}>
            <div className="thumb" style={vars(i)} />
            <h2>{t}</h2><span>{k}</span>
          </div>
        ))}
      </div>
    </>
  );
}

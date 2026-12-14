import { ROUTES } from '../../../shared/routes.js';

const work = ROUTES[1];
export const metadata = { title: work.title };
const PROJECTS = [
  ['01', 'Gulf Lines', 'Brand film', '2025'],
  ['02', 'Souq Notes', 'Product site', '2025'],
  ['03', 'Majlis Audio', 'Sound identity', '2024'],
];

export default function Work() {
  return (
    <>
      <p className="kicker fade">{work.no} / {work.label}</p>
      <h1 data-split>{work.h1}</h1>
      <p className="lede fade">{work.lede}</p>
      <ol className="index">
        {PROJECTS.map(([n, t, k, y]) => (
          <li className="row" key={n}>
            <span className="rule" />
            <span className="no fade">{n}</span>
            <span className="ttl fade">{t}</span>
            <span className="kind fade">{k}</span>
            <span className="yr fade">{y}</span>
          </li>
        ))}
      </ol>
    </>
  );
}

// The old knowledge pool: cut off and kept until the owner says delete
// (LEDGER 5dt). Its pages, their copies and whatever only its machinery
// reaches form one group, neither used nor on the deletion list.
import { mapOf } from './walk.mjs';

const PAGE = /\.(md|json)$/;

/** @param cfg { content: globs, except: prefixes, entries: files } */
export function poolOf(repo, roots, ruled, cfg) {
  const stays = (p) => cfg.except.some((d) => p.startsWith(d));
  const content = new Set(cfg.content.flatMap((g) => repo.glob(g))
    .filter((p) => !stays(p)));
  const entries = new Set(cfg.entries.filter((p) => repo.files.has(p)));
  const cut = (p) => content.has(p) || entries.has(p);
  const full = mapOf(repo, roots, ruled);
  const without = mapOf(repo, roots, ruled, cut);
  const pages = new Set([...content].filter((p) => PAGE.test(p))
    .map(repo.read).filter(Boolean));
  const only = (p) => !without.files.has(p) && !without.undecided.has(p);
  const copy = (p) => PAGE.test(p) && !without.files.has(p)
    && pages.has(repo.read(p));
  const pool = new Set([...content, ...entries,
    ...[...full.files.keys(), ...full.undecided.keys()].filter(only),
    ...repo.paths.filter(copy)].filter((p) => !stays(p)));
  return { full, pool };
}

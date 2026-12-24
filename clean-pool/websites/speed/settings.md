# Our settings for a client's site: value, reason, check

"Build" means the site build already writes it. "Check" means delivery
refuses the site without it (`tools/lib/site-optimise.mjs`,
`site-vitals.mjs`).

## Caching and sending

| Setting | Value | Why | Who |
|---|---|---|---|
| Page (HTML) | `max-age=300, must-revalidate` | fixes show | build |
| `fonts/`, `img/` | 1 year, `immutable` | named by content | build |
| `assets/`, manifest | `max-age=3600` | names do not change | build |
| Text compression | gzip or better | far less to send | `speed/hosts.md` |
| Pictures, films | never compressed again | already are | `speed/hosts.md` |
| Byte ranges | on | a film can start and seek | host; `curl -r` |
| HTTP/2 | on | many files, one line | host; `curl -sI` |

Never give a year to a file whose name stays when its contents change. In
`img/` and `fonts/` put a short hash in each name (`hero-3f9a1c.webp`); the
build does. A file you cannot rename that way goes in `assets/`.

## What the page sends

| Setting | Value | Who |
|---|---|---|
| Pictures | AVIF or WebP, `srcset` and `sizes` | build, check |
| Picture boxes | `width` and `height` set | you; layout check |
| Largest first-screen picture | `fetchpriority="high"`, not lazy | build |
| Pictures below the fold | `loading="lazy"` | build |
| Typefaces | own WOFF2, `font-display:swap` | build, check |
| Films | poster, `preload="none"`, no `src` yet | check |
| A film that plays itself | `muted playsinline` | check |
| Scripts | `defer`, `async` or module | check |
| 3D file | Draco or Meshopt over 100 KB | check |
| 3D library | `import()` when near (`speed/heavy-pages.md`) | you |
| Other companies' scripts | none unless the client asks | you |

## Marks on a slow phone (lab), refused over

Largest paint 2.5 s; first paint 1.8 s; layout shift 0.1; blocking 200 ms
(it stands in for INP, which a lab cannot read).

## Missing page, offline, health

- A missing address answers 404, not 200, with a way home. That page is
  shown at any depth: start its links and files with `/`.
- No offline worker: an old copy can keep a fixed site from being seen.
- A site of plain files needs no health page. After going live, open the
  home page and one inner page and see 200.

## Search and share data

On every page: `title`, description, canonical, `og:image`, viewport. The
missing page needs only title
and viewport. All five are cheap; the sites that lack one lose it in shares
and results.

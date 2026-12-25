# What ten strong sites do (measured 24 December)

apple.com, nike.com, microsoft.com, stripe.com, rivian.com, oryzo.ai,
lightshiprv.com, seed.com, kombudrinks.com, polestar.com. One phone-size
load each; none refuses robots. Numbers per site:
`docs/verification/clean-pool/make-fast-measured.txt`.

| Matter | Seen | What we take |
|---|---|---|
| HTTP version | HTTP/2 on 10; HTTP/3 offered by 3 | HTTP/2 at least |
| Page text | compressed on 10 (gzip 5, br 3, zstd 2) | compress |
| Page cache | short or none on 10: 0 s to 15 min | never long |
| Named-by-content files | a year on stripe, rivian, seed, polestar | a year |
| Pictures | AVIF or WebP on most; kombu mostly PNG | AVIF, WebP |
| Lazy pictures | nike 128 of 135, stripe 40 of 41; apple 0 | below the fold |
| Font preload | 6 of 10 | the first-screen face |
| Films | every one seen muted and inline | the same |
| Film before play | `preload="none"` on apple, rivian, lightship | the same |
| Streaming (HLS) | nike, lightship | see `speed/not-yet.md` |
| Script | 308 KB (oryzo) to 3.9 MB (nike) | far less |
| Page weight | 2.0 MB (apple) to 15.7 MB (nike) | no target of theirs |
| Other companies' hosts | 0 (apple) to 67 (seed) | none unasked |
| Offline worker | none of 10 | none |
| Missing page | real 404 on 9; seed answers 403 | real 404 |
| Canonical; description; share picture | 10; 9; 9 | all three |

Strong brands are not all fast: on this load the largest paint came after
2.5 s on nike, microsoft, oryzo and kombu, and microsoft's layout moved
0.53. Copy a setting for its reason, never because a big name has it.

These are one lab reading from a data centre, not what visitors get.
Response to a tap (INP) was not measured.

# Licensed music beds (CC0)

The only music a client film may carry until the generated-music plan
covers client work. `index.json` files per track: mood, title, author,
licence, page (`sites` + `page`), the date the page was read, the site's
robots rule and terms, the hash of the copy kept here (the first 60
seconds or less, 128 kbit/s MP3, tags removed) and what code measures:
length, tempo (null: no clear beat, so cuts are left as made), loudness,
dB in each tenth of the track and silence at both ends.

No person has listened to any track. The film-editor seat picks on the title,
the album's name and the measures.

## Ramadan and "no music"

A Ramadan film may carry a calm, soft bed only: the code offers and
accepts health, property, cafe or heritage tracks with no tenth of the
track over -16 dB. A film with `music: "none"` (the client asks for no
music) gets no bed. With no fitting track the film goes out with its
voice and natural sound, and the record says why.

## Held, by mood

| mood | held |
|---|---|
| heritage (oud, qanun, frame drum, ney) | none |
| health (calm) | two |
| property (acoustic) | two ukulele |
| cafe (lo-fi) | two |
| retail (bright) | three |
| app | five |

## Source

Every track is from the author's own site, loyaltyfreakmusic.com, read
on 24 December 2026. Its robots file allows the fetch (`User-agent: *`,
`Disallow: /wp-admin/` only), each album page is marked CC0 1.0, and its
FAQ allows commercial use with no credit needed. The licences file of a
film still names the author and the page.

## Adding a track

Read the site's robots file and terms before the first fetch and quote
both in the track's record (`robots`, `terms`): a track without them is
refused. Only CC0, uploaded by the author. Then run
`node --test tools/film-bed.test.mjs`.

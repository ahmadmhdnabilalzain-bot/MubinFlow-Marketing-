# Licensed music beds (CC0)

The only music a client film may carry until the generated-music plan
covers client work. Every track is from OpenGameArt and marked CC0 on
its own page (read 24 December 2026). `index.json` files per track:
title, author, licence, page (`site` + `page`), the file's name there,
the measured tempo and the hash of the copy kept here. Each copy is the
track's first 60 seconds or less, as 128 kbit/s MP3, tags removed.

A track is kept only if the beat grid finds a clear beat in it, so the
film can cut on it. None has been listened to (`heard: false`): the
sound seat picks from the title, the author's words and the tempo.

## Missing, by mood

| mood | wanted | held |
|---|---|---|
| heritage | oud, qanun, frame drum, ney | none |
| health | calm warm piano and soft pad, 70 to 90 bpm | none |
| property | warm acoustic guitar, soft piano, light pad | none |
| cafe | soft lo-fi, warm keys, brushes | none sure |
| retail | bright modern pop, 115 to 128 bpm | one dance track |
| app | clean modern electronic | two |
| Ramadan | slow, soft percussion, 70 to 85 bpm | none |

Calm piano, lo-fi and acoustic CC0 tracks were screened and left out:
no clear beat was found in them.

## Adding a track

Only CC0, or terms as free for commercial client use. Add the file and
its row, then run `node --test tools/film-bed.test.mjs`.

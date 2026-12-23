# fix-large-media: where a large client film was held whole (LEDGER 4wj)

Read on 2026-12-21: every call that reads a stored file's bytes
(`files.read`) or a finished film from disk (`readFileSync`), on the
order path. "Fixed" means it now streams; "Safe" says why it cannot
hold a client's film.

## Fixed (now in pieces)

- Files port, all four adapters (memory, local disk, database, object
  store) and the queue's prefix wrapper: `putStream`, `putFile`,
  `readStream`, `readToFile`, `uploadAddress`, `finishUpload`,
  `receiveUpload`; the byte calls stay for small files.
- Client upload: the browser asks `/client/upload`, sends the file to
  the address it is given (the object store's signed address, so not
  through the web server), and `/client/upload/finish` checks size and
  type. A folder or database store answers by `/client/upload/<token>`,
  which streams to disk.
- Download of a kept file (`/api/file/...`): sent as a stream with its
  length, not read whole.
- Studio analysis (`media-studio` `analyse`): the film is written to
  the work folder in pieces, then ffprobe and the scan read the path.
- Studio render store (`media-studio/src/store.ts`): a made film is
  stored from its path, not read whole.
- Finishing runner (edit, reframe, captions, export all run here):
  sources come to the work folder with `readToFile`; the finished
  film is kept with `putFile`. Picture runner likewise.
- Hashes of a finished film in `edit` (`blender.ts`, `render.ts`,
  `deliver.ts`, `resolve.ts`): 1 MiB at a time (`hash-file.ts`).
- Final-render hash (`marketingHashOfFile`): streamed.
- "Is the file there" checks (`toolhost-finish`, `toolhost-render`,
  `toolhost-site`): open the file and read none of it.
- Site workspace import: the size is asked before the file is read, so
  a film is refused for size without being read.
- Viewer (`viewer-frames`): the first bytes say whether it is a
  picture; a film is refused without being read.
- Client 3D model: raised to 200 MB; a model over 25 MB goes as the
  body of the request, stored in pieces, then checked.

## Safe, and why

- Delivery zips (site zip, logo kit): built from the site workspace,
  which holds at most 40 MB (`WORKSPACE_LIMITS.maxBytes`) and 60 MB of
  built output; no client film is in them.
- Intake papers (`intake-file.ts`): purposes logo, profile, licence,
  catalogue, other are held to 8 MB by the port.
- Stills read whole (picture checks in `toolhost-render`, `road`,
  `vision`, `pilot`, `media-gen`): PNG or JPEG frames and JSON sheets.
- `ffmpeg` raw frames (`grade-frames`, `web-alpha`): at most a given
  number of scaled frames, whatever the source's size.
- The glTF checker reads a model whole: the asset pipeline parses a
  whole file, so the model is bounded at 200 MB instead.

## Round 2: platforms, Range, the upload control

- Zernio (`connect-zernio`, `worker-service`, `host-prod` door): a film
  is a `DiskFile` (path, size, hash taken in pieces) and the one PUT to
  the storage address is streamed from disk with its length.
- TikTok: the film is made a local file, the checker is given the path,
  and each chunk (32 MB, 8 MB in the test) is read from disk by range.
- YouTube: the resumable upload now sends 8 MiB pieces with
  `Content-Range` (a multiple of 256 KiB), resuming by the guide's
  rules; a film that fits one piece goes as before.
- Meta (Instagram reel, Facebook reel): the upload to `rupload` is one
  streamed body from disk with `offset` and `file_size`. A Facebook long
  film is pulled by Meta from an address and never read.
- The checker (`host-prod/src/check.ts`) measures a film at its path.
- Download route: `Range` answered with 206 and `Content-Range`, 416
  for a range past the end, `Accept-Ranges: bytes`.
- Client set-up page: a control sends a film, sound or picture to the
  address the server gives, shows progress, and shows refusals in the
  server's words.

## Left

- Connectors not converted: X, LinkedIn, Pinterest, Snapchat, Threads
  and Google Business Profile still read a film whole to send it, under
  each platform's limit (X 512 MB, LinkedIn 5 GB, Pinterest 2 GB, ...).
  Instagram's own limit (300 MB) stands.
- Facebook long films and TikTok "pull" posts hand Meta or TikTok an
  address; nothing is held.
- A film sent by the control is kept in the client's storage but is not
  yet named in any record (no record type holds a film's reference).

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

## Left (not on the order path)

- The ten platform connectors (`connect-*/src/media.ts`) read a file
  whole to check it and to send it, under each platform's own limit.
  A film for a platform is held whole while it is sent.

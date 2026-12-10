ROLE: WORKER

# Brief: Blender finishing on a rented RunPod machine

Branch `claude/w-blender-runpod`, from `main`. Report to the lead
session named in your kickoff message with `send_message`, and
repeat the report as your final message. Timebox: 150 minutes;
progress line to the lead at 75.

## Goal and done-when

The Blender engine (`packages/edit`, `docs/finishing-blender.md`)
runs today only where Blender is installed. The owner's ruling
(`LEDGER.md` 4bv): edits run on a RunPod graphics-card machine
rented per second, started for one edit and stopped straight
after; no licence is bought. Done when:

1. **Image.** A Dockerfile (new folder `engines/blender-image/`)
   with Blender 5.3, FFmpeg and a job runner, built by a GitHub
   Actions workflow (new file under `.github/workflows/`) into
   `ghcr.io/ahmadmhdnabilalzain-bot/mf-blender`, pullable without
   a login (check; report if it is not public).
2. **File gateway.** Cloudflare R2 is enabled on the owner's
   account. Create a private bucket `mf-media` with a rule that
   deletes objects after 7 days, and a Worker `mf-files` (source in
   new folder `engines/files-gateway/`) bound to it:
   `POST /sign {key, method: GET|PUT, ttlSeconds <= 7200}` returns
   a URL signed with HMAC-SHA256 over key, method and expiry;
   `GET` and `PUT /o/<key>?exp=&sig=` check the signature and
   stream R2. `/sign` needs `Authorization: Bearer <token>`.
   The signing key and the token are random, made by a script
   (`tools/gateway-token.mjs`) that sets them as Worker secrets
   through the Cloudflare API and keeps the token only in
   `~/.config/mubinflow/gateway-token` (mode 600) in the session's
   container; `rotate` makes new ones. Never print, log or commit
   either. Use the Cloudflare tools of your session; if you have
   none, stop and report the exact deploy steps to the lead.
3. **Remote engine.** A new package `packages/edit-remote`: a
   `FinishingEngine` that writes the existing Blender job file,
   uploads it and the inputs through the gateway, starts a pod
   (`POST https://api.runpod.io/v2/pods`, Secure Cloud, the
   cheapest available NVIDIA card with at least 16 GB from a list
   in data, the image above, a signed job address in its
   environment), waits for the result object, downloads it,
   and terminates the pod. A pod never outlives 60 minutes: the
   runner stops itself on finish or failure, and the engine
   terminates it as well. Cost is recorded from the card's hourly
   rate times the seconds run. The RunPod key is added by the
   session's network as `Authorization: Bearer` on
   `api.runpod.io`; the code sends no key of its own.
4. **Tests** through scripted HTTP seams for the engine, the
   gateway's signing and refusal paths, and the runner's steps.
5. **One live proof**, spend at most US$0.50: render a 10-second
   film from the suite's own test media on a real pod, download
   it, check it with ffprobe, confirm the pod is gone. Report the
   seconds, the card and the cost. Nothing else is run live.
6. `npm run check` passes.

## Scope

In: the new folders and package above, the workflow file, the
token script, and one line in `packages/edit/README.md` naming the
remote engine. Out: every other file. `packages/edit` source is
not changed (wrap it; report if that is impossible).

## Decisions made

- Pay per use only; Secure Cloud, never community machines, for
  clients' material. Objects expire after 7 days.
- No relay address, token or key is written into the repository.

## Checks to run

`pnpm install --frozen-lockfile`, the new packages' tests,
`node tools/check-lines.mjs`, `npm run check`.

## Report

Files changed, the image's address and whether it is public, the
gateway's address, the live proof's figures, `npm run check`
result, anything left open.

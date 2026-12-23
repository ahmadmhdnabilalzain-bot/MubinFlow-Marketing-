ROLE: WORKER

# W-LAUNCH-SWITCH: a site goes live by one switch, never file by file

Read `docs/briefs/attachments/lean-rules.md` first and follow it. Do the
work yourself, start no sub-sessions. Never read `HANDOVER.md` or
`LEDGER.md`. Branch `claude/w-wave1-launch`; push there only.

## Why

Putting files over a client's files and taking them back has been
mended five times and each new reader finds another way to lose the
client's work. The design is wrong, not the patches. No client site has
gone live this way yet, so nothing old must be kept working: the old
path is REMOVED, not kept beside the new one.

## File hosts (cPanel, SFTP)

1. **Our own folder.** Each release goes into a new folder in the web
   root with a random name (`mf-` and 16 letters or digits). It must be
   absent when made; its name is saved on the order before the first
   write; it holds a marker file with an id only that order knows. No
   other path is written in this step. An upload that breaks harms
   nobody: go on where it stopped, or start a new folder.
2. **Proof before the switch.** Every file, pictures and fonts too, is
   fetched over the client's own address from that folder and compared
   by sum with what we sent. The folder answers search engines with
   noindex until it is live. In the same folder, never in theirs, prove
   that the host obeys the rewrite rules we need. If it does not (other
   server, rules switched off): stop there, say so, offer the zip.
3. **The switch.** One write: our marked block at the TOP of the web
   root's `.htaccess`. A request for a file of ours, a page address of
   ours or a redirect of the build is served from the folder; all else
   goes on to what the client has; `/.well-known/` is never taken. Read
   the file just before the write; if it is not what was read for the
   plan, plan again. Keep the bytes. Where the host can rename, write
   beside it and rename. Read back, then look at the live address past
   every cache.
4. **The way back is always the same:** read `.htaccess` as it is NOW,
   take out our marked block (or name the release before), write, read
   back. Everything else in the file stays as it is now, so a change the
   client made since is kept. A half-written file (the start of exactly
   what we sent) is ours and is put right from the kept bytes.
5. **State is read, never remembered.** Killed anywhere, the next run
   reads the block on the host and the marker in the folder and knows:
   not switched, switched and good, switched and bad.
6. **Clearing up.** Only a folder named on this order, with this order's
   marker, that no block names. The last two releases stay.
7. **Staging.** The rehearsal in `_staging` and writing into any folder
   that was there before are removed. The client's copy (backup) is
   still taken before the first launch, as a service, and nothing in the
   way back depends on it: say in the words that pictures may not be in
   it where that is so.

## Hosts with releases (Netlify, Vercel, Cloudflare)

- Upload as a release that is not live, check it, read which release is
  live, and only then make ours live, in one call. If another release
  than the one we planned on is live: stop, tell, plan again.
- Where the host has no such call (Pages), read again directly before
  the one call that goes live, and say in the report how long that gap
  is.
- Back: only when the live release is ours, to the one read before ours.
  A field missing from an answer is unknown, never "no site". Releases
  in a final state are not cancelled. A waiting release of ours that
  could still go live is looked at again until it is final.

## Truth and telling

One table maps (what the host shows, what we wrote) to one result and
one sentence for client and team. "Put back" only after reading the host;
nothing written means "nothing was changed" and the host's own reason
(a key that no longer works asks for a new key). Every result that is not
good opens one matter for the team, tells once, and closes by the event
that mends it. After three failed launches of one build it waits for a
person. Only a clear "not found" from the host means absent; every other
fault is unknown.

## Proof

- Stand-in hosts that behave like real ones: other people's files, own
  `.htaccess` with WordPress rules, capitals treated as equal, uploads
  that break in the middle, answers that come late, twice, cut or
  cached, binaries changed by the host, full disk, keys that expire.
- For EVERY call to the host: kill after it and before it, and let the
  client change any file at that moment. After each: every byte of the
  client that is not our block is as the client left it. Write this as
  one loop over all steps, not as single cases.
- A real Apache in the container (`apache2` from the package mirror) with
  a WordPress-like `.htaccess`: the rules work, old pages still answer,
  redirects work, the way back works. File the output.
- Plant a fault for each numbered point; the loop must fail.

## Report

What was removed, what stays possible to go wrong and how small it is,
which host behaviour comes from documents only, all checks with numbers.
Every new sentence for clients is held in English until its Arabic is
reviewed: show the check that proves it.

# Storage budget and paid-partnership disclosure

We never shoot or reshoot: where this page says to, ask the client for
another file, or generate the shot.

Read to size drives and the offload for a shoot, to write the
checksum record (ascmhl), and to plan how a paid post or video
carries its disclosure, paid or AI-made. Sources [S34200] to [S34205],
[S38806] are in [sources](../sources.md), read 2026-12-14.

## Storage budget from data rates

Rules first:

1. The data rate comes from the maker's table for the exact format,
   codec and frame rate. ProRes rates per flavour and frame rate, 25p
   included, are in the `ffmpeg` pack, `encoding-prores-and-masters.md`,
   its ProRes table; never write one from memory.
2. GB per hour = Mbit/s x 3600 / 8000. Gigabytes are 1000 MB.
3. Rolling time, not clock time: a shoot day rolls a fraction of its
   hours. Take the fraction from the stripboard
   ([stripboard](../library/money-development/stripboard-and-call-sheet.md)).
4. Multiply by three copies (offload rule in
   [offload](../library/money-development/set-safety-and-offload.md))
   and add headroom for retakes. [judgment: 25%]
5. Card size: the camera's drive sizes are 1 TB and 2 TB Codex
   Compact Drives [S34200]; the drive also caps ARRIRAW fps
   ([camera specs](../frameworks/camera-specs-and-flicker.md)).

Worked case (arithmetic only: 100 Mbit/s is an example, not a camera
rate): 100 x 3600 / 8000 = 45 GB per rolling hour. Three rolling
hours: 135 GB. Three copies: 405 GB. Plus 25%: about 506 GB, so one
1 TB drive covers the day's camera copy and the other copies sit on
the offload disks. Done when the plan states rate, rolling hours,
copies, headroom and the drive count.

Check a delivered file: its reported bitrate against its flavour's
table row; a gap over the row means the wrong flavour or a re-encode.

## Checksum record with ascmhl

The [offload rule](../library/money-development/set-safety-and-offload.md)
says verify each copy against a manifest.
The ASC MHL tool writes that record as a history of generations in an
`ascmhl` folder beside the media [S38806]. Run here: ascmhl 1.2 from
PyPI, 2026-12-14.

Hash formats allowed with `-h` or `--hash_format`: md5, sha1, xxh128,
xxh3, xxh64, c4 [S38806]. sha256 is not one: `-h sha256` stops with
"'sha256' is not one of 'md5', 'sha1', 'xxh128', 'xxh3', 'xxh64',
'c4'". With no `-h`, a run here used xxh128.

- `ascmhl create [-v] [-h fmt] ROOT`: hash every file, compare with
  the history, write a new generation.
  - `-n`, `--no_directory_hashes`: directories without hashes.
  - `-dr`, `--detect_renaming`: detect renamed files by hash.
  - `-i pattern`, `-ii file`: ignore a pattern, or a file of them.
  - `-sf FILE` (repeat): single files, no completeness check; needs
    an existing history.
  - Creator info: `--location`, `--comment`, `--author_name`; the
    email, phone and role flags need `--author_name` [S38806].
- `ascmhl diff ROOT`: no hashing; lists new and missing files.
- `ascmhl info [-v] ASCMHL_PATH`, and `info -sf FILE`: generations,
  and one file's history.
- `ascmhl flatten ROOT DEST`: one external manifest from the history.
- `ascmhl-debug verify [-sf FILE] [-dh] ROOT`: verify without writing
  a generation.

Exit codes seen here (ascmhl 1.2, not documented on the page):
hash mismatch on `create` 11; missing file on `diff` 10; new file on
`diff` 21; clean run 0. A script that wants "all good" tests for 0.
`create` on a folder with new files records them as new entries and
exits 0. The page lists create, diff, and parts of flatten and info as
implemented (status dated 2022-09); `verify` is in the debug tool; do not
plan renames or chain-file checks on it [S38806].

Worked case: a card copied to drive A and B. 1. On the card:
`ascmhl create -v -h xxh128 /card`. 2. After each copy: `ascmhl create
-v /driveA/card`; a mismatch prints "hash mismatch for A.mov" and
exits 11. 3. Hand the folder with its `ascmhl` folder to the editor;
they run `ascmhl diff`. Done when every copy shows a clean generation.

## Disclosure on a paid partnership

The plan carries the disclosure as a deliverable row, not a caption
afterthought. The brand is a tagged partner on Instagram; on YouTube
and TikTok a setting adds a label.

1. **Instagram**: the paid partnership label is required by the
   platform's branded content policies for organic branded content in
   Feed, Stories, Broadcast Channels, Live, Reels and videos
   [S34204]. The brand needs a professional account and approves the
   first tag; until approved, the label shows without the brand's
   name; if the brand denies, the label is removed [S34204].
   Removing the brand later notifies it and ends its insights
   [S34204].
2. **YouTube**: select the paid promotion setting in video details;
   it adds a label at the start of the video [S34205]. The paid
   setting also opens age and country restrictions, set in YouTube
   Studio on a computer [S34205].
3. **TikTok**: turn on the content disclosure setting for any post
   that promotes a brand, product or service [S36601]. In the post
   screen: Content disclosure and ads, then Disclose commercial
   content, then choose Your brand or Branded content; Branded content
   adds a Brand partnership tag, authorised for 60 days by default
   [S36602]. Once saved, the post carries a Commercial content label,
   and "Paid partnership" when it promotes a third party [S36602].
   An undisclosed post may leave the For You feed; the poster has 24
   hours to answer a notice [S36601]. Projects run through TikTok One
   switch the setting on automatically [S36602].
4. Applicable law is the creator's and the partners' own: a platform
   label does not replace it [S34205]. UAE advertiser rules:
   the `compliance` pack, `advertiser-and-creator-permits.md`.
   No claim of regulator acceptance is made.

Worked case: a Reel with a brand partner. Rows: label on (Instagram),
brand account has accepted the request (check before posting). A
cut-down for YouTube Shorts adds the paid promotion setting.
Done when each row names its platform's disclosure.

## Disclosure of AI-made media

A generated shot, voice or face can need a platform label. The label
rules (when one is required, when not, per platform) are held in the
`platform-specs` pack, [SKILL.md](../../platform-specs/SKILL.md),
topic "AI-generated content labels"; the advertiser and UAE position
is in the `compliance` pack,
[ai-generated-content.md](../../compliance/ai-generated-content.md).
Do not write a platform's threshold into a plan: read those two files.

What the plan records for each deliverable row, so the label can be
decided: route (generate, film, composite); what is synthetic (picture,
voice, face of a real or invented person, text); what is only graded
or edited; and the label setting the platform file gives.

Examples (a plan row, then the entry; yes or no is for the label file
to decide, the row only supplies the facts):
1. Colour grade, denoise and background removal on a filmed
   product shot: route film; synthetic: none; edited only. Row says
   "edit only, no AI label inputs".
2. A generated voice reads the Arabic script: synthetic voice, no real
   person named. Row flags "synthetic voice" for the label check.
3. A generated presenter's face that looks like a real person: row
   flags "photoreal synthetic face"; the likeness rule in
   `compliance` applies first (a real person needs written consent).
4. A filmed presenter with text, logo and price added in post: edit
   only; the added text is not synthetic media. Row says so.
5. A generated landscape plate with a filmed product composited in:
   row flags "synthetic scenery, composite"; no person involved.
Done when every deliverable row has a "synthetic elements" cell and a
"label setting" cell, never blank.

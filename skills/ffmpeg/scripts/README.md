# Scripts

Two small tools, each with tests beside it. They need Node 22 and
nothing else; they read files and print, and never run FFmpeg.

Run the tests from the repository root:
`node --test skills/ffmpeg/scripts/*.test.mjs`.

## check-probe-spec.mjs

Checks an `ffprobe` JSON against a platform spec and prints each
failing field with what the file has and what the spec wants. Exit 0
when the file passes, 1 when any field fails.

```text
ffprobe -v error -show_format -show_streams -of json out.mp4 > out.json
node check-probe-spec.mjs out.json specs/social-9x16.json
```

A spec has `video`, `audio` and `container` sections. A value is a
scalar (must equal), an array (one of), `{min, max}` (a range) or a
`max_` or `min_` key (a ceiling or floor). The two specs in `specs/`
are examples built from the sizes in platform-specs and from
encoding-prores-and-masters.md; write a new JSON for each row of a
media plan, from the platform's own page, and cite the page in the
job. The checker reads the first video stream that is not an attached
picture, so a cover image does not confuse it.

Read when: a file must be proved against a spec before hand-off
(judging-an-ffmpeg-output.md, playbook-ad-versions.md).

## loudnorm-pass2.mjs

Builds the second-pass `loudnorm` command from the first-pass
measurement. It accepts the JSON block or the raw FFmpeg log, refuses
a silent input, and warns when linear mode will revert to dynamic:
the target loudness range is below the source's, or the gain would
push the true peak above the ceiling.

```text
node loudnorm-pass2.mjs first.json in.mp4 out.mp4 --I -14 --TP -1 --LRA 11
```

It prints the command to run; the warnings go to stderr. Read the
summary line `Normalization Type:` after the run (audio-loudness.md).

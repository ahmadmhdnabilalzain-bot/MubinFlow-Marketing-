# Voice A/B key (owner blind test)

Status 2026-12-16: **no samples exist yet.** Three blockers stopped the
run before any audio was made; none was worked around. See
[MEASURES.md](MEASURES.md) for what was and was not measured.

Open the key only after judging. Sample files will be named
`s01.mp3` to `s12.mp3` in a shuffled order; the table below is filled
in the same commit that adds them.

## The four lines (plain, no superlatives; Daleel is a made-up brand)

1. Greeting: هلا والله، حياكم الله في دليل للعناية المنزلية.
2. Price: تنظيف الغرفة الواحدة يبدأ من مئتين وتسعين درهم.
3. Product: منظف دليل للأرضيات الخشبية، عبوة لتر واحد.
4. Call to action: احجز موعدك اليوم من الموقع، أو كلمنا على الواتساب.

The price is written as words, as the shortlist advises.

## Systems planned

- ElevenLabs `eleven_v4`, language `ar`, seed 4410, stability 0.6,
  similarity boost 0.75, style 0, speed 1.0, mp3 44.1 kHz 128 kbit:
  Hamad (`E00MM01nXHc0GotrlbTi`) and Dana (`pOXs6KAN1CzLNjepoMnn`),
  the two voices that scored 5 of 5 on previews.
- Audar-TTS-V1-Flash, Q4_K_M, CPU, temperature 0.7: two shipped
  synthetic reference voices, `demo_male_1` and `demo_female_1`.

## Name map

| file | system | voice | line |
|---|---|---|---|
| (none yet) | | | |
